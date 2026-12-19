import {
  assertAtomicInvocation,
  CacheAdapter,
  normalizeAtomicResult,
  translateAtomicEngineError,
  type AtomicFlow,
} from '@aomex/cache';
import { Redis, type RedisOptions } from 'ioredis';
import { compileFlowLua } from './compile-flow-lua';

export type { RedisOptions };

/** 加一；仅当结果为 1 时设置过期。ARGV[1] 为毫秒。先确认是非负整数再 INCR，避免 PEXPIRE 失败留下无 TTL 的键。 */
const INCREASE_ON_CREATE_LUA = `
local px = tonumber(ARGV[1])
if px == nil or px ~= px or px < 0 or px == math.huge or px ~= math.floor(px) then
  return redis.error_reply('ERR value is not an integer or out of range')
end
local n = redis.call('INCR', KEYS[1])
if n == 1 then
  redis.call('PEXPIRE', KEYS[1], px)
end
return n
`;

/** 加一；每次都重设过期。ARGV[1] 为毫秒。先确认是非负整数再 INCR。 */
const INCREASE_ON_INCREMENT_LUA = `
local px = tonumber(ARGV[1])
if px == nil or px ~= px or px < 0 or px == math.huge or px ~= math.floor(px) then
  return redis.error_reply('ERR value is not an integer or out of range')
end
local n = redis.call('INCR', KEYS[1])
redis.call('PEXPIRE', KEYS[1], px)
return n
`;

export class CacheRedisAdapter extends CacheAdapter {
  public readonly redis: Redis;
  protected version?: string;
  /** `EVALSHA` 缓存：lua 源码 → sha1 */
  protected readonly atomicScriptShas = new Map<string, string>();

  constructor(config: RedisOptions) {
    super();
    this.redis = new Redis({ ...config, lazyConnect: true });
  }

  getValue(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  /** 对齐 Redis GETDEL（需 Redis ≥ 6.2） */
  getAndDeleteValue(key: string): Promise<string | null> {
    return this.redis.getdel(key);
  }

  async setValue(
    key: string,
    value: string,
    duration?: number | undefined,
  ): Promise<boolean> {
    let result: 'OK';
    if (duration !== undefined) {
      result = await this.redis.set(key, value, 'PX', duration);
    } else {
      result = await this.redis.set(key, value);
    }
    return result === 'OK';
  }

  override async setNotExistValue(
    key: string,
    value: string,
    duration?: number | undefined,
  ): Promise<boolean> {
    let result: 'OK' | null;
    if (duration !== undefined) {
      result = await this.redis.set(key, value, 'PX', duration, 'NX');
    } else {
      result = await this.redis.set(key, value, 'NX');
    }
    return result === 'OK';
  }

  override async setExistValue(
    key: string,
    value: string,
    duration?: number | undefined,
  ): Promise<boolean> {
    let result: 'OK' | null;
    if (duration !== undefined) {
      result = await this.redis.set(key, value, 'PX', duration, 'XX');
    } else {
      result = await this.redis.set(key, value, 'XX');
    }
    return result === 'OK';
  }

  async existsKey(key: string): Promise<boolean> {
    const count = await this.redis.exists(key);
    return count === 1;
  }

  async deleteValue(key: string): Promise<boolean> {
    await this.redis.del(key);
    return true;
  }

  async deleteAllValues(): Promise<boolean> {
    const { redis } = this;
    const redisPrefix = redis.options.keyPrefix ?? '';

    if (redisPrefix) {
      await redis.eval(
        `
for _,k in ipairs(redis.call('keys', ARGV[1])) do 
  redis.call('del', k) 
end
`,
        0,
        `${redisPrefix}*`,
      );
    } else {
      await redis.flushdb();
    }
    return true;
  }

  override async increaseValue(
    key: string,
    options?: CacheAdapter.IncreaseOptions,
  ): Promise<number> {
    if (options === undefined) {
      return this.redis.incr(key);
    }
    if (options.durationOnIncrementMS !== undefined) {
      const result = await this.evalAtomic(
        INCREASE_ON_INCREMENT_LUA,
        [key],
        [String(options.durationOnIncrementMS)],
      );
      return Number(result);
    }
    const result = await this.evalAtomic(
      INCREASE_ON_CREATE_LUA,
      [key],
      [String(options.durationOnCreateMS)],
    );
    return Number(result);
  }

  override decreaseValue(key: string): Promise<number> {
    return this.redis.decr(key);
  }

  override async expireKey(key: string, duration: number): Promise<boolean> {
    const changeRow = await this.redis.pexpire(key, duration);
    return changeRow === 1;
  }

  override async ttlKey(key: string): Promise<number> {
    const result = await this.redis.pttl(key);
    return result;
  }

  override async leftPushValue(key: string, ...values: string[]): Promise<boolean> {
    const changeRow = await this.redis.lpush(key, ...values.reverse());
    return changeRow >= 1;
  }

  override async rightPopValue(key: string): Promise<string | null> {
    const result = await this.redis.rpop(key);
    return result;
  }

  override async disconnect(): Promise<void> {
    const { status } = this.redis;
    if (status === 'end' || status === 'close') return;
    this.redis.disconnect();
  }

  /**
   * 把流程编译成 Lua，再用 `EVAL` / `EVALSHA` 执行。
   * 脚本先快照 KEYS，失败时写回，避免留下半截写入。
   */
  override async runAtomicScript(
    flow: AtomicFlow,
    keys: string[],
    argv: string[],
  ): Promise<string> {
    assertAtomicInvocation(flow, keys);
    const result = await this.evalAtomic(compileFlowLua(flow), keys, argv);
    return normalizeAtomicResult(result);
  }

  protected async evalAtomic(
    lua: string,
    keys: string[],
    argv: string[],
  ): Promise<unknown> {
    const { redis } = this;
    let sha = this.atomicScriptShas.get(lua);
    if (!sha) {
      sha = (await redis.script('LOAD', lua)) as string;
      this.atomicScriptShas.set(lua, sha);
    }
    try {
      return await redis.evalsha(sha, keys.length, ...keys, ...argv);
    } catch (error) {
      // 取出错误文案，用来判断是不是脚本缓存失效
      const message = Error.isError(error) ? error.message : String(error);
      // 不是 NOSCRIPT：脚本本身失败，翻译后抛出，不重试
      if (!message.includes('NOSCRIPT')) throw this.normalizeAtomicError(error);
      // Redis 执行过 SCRIPT FLUSH 或重启后，本地 sha 已失效，需要重新 LOAD
      sha = (await redis.script('LOAD', lua)) as string;
      // 用新 sha 覆盖本地缓存，后续调用继续走 EVALSHA
      this.atomicScriptShas.set(lua, sha);
      try {
        // 用新 sha 再执行一次
        return await redis.evalsha(sha, keys.length, ...keys, ...argv);
      } catch (retryError) {
        // 重试仍失败：按同样规则翻译错误后抛出，不再二次 LOAD
        throw this.normalizeAtomicError(retryError);
      }
    }
  }

  /** 脚本失败时改成与内存、文件适配器相同的错误文案 */
  protected normalizeAtomicError(error: unknown): unknown {
    const message = Error.isError(error) ? error.message : String(error);
    return translateAtomicEngineError(message) ?? error;
  }
}
