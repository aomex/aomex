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

  override increaseValue(key: string): Promise<number> {
    return this.redis.incr(key);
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
      const message = Error.isError(error) ? error.message : String(error);
      if (!message.includes('NOSCRIPT')) throw this.normalizeAtomicError(error);
      sha = (await redis.script('LOAD', lua)) as string;
      this.atomicScriptShas.set(lua, sha);
      try {
        return await redis.evalsha(sha, keys.length, ...keys, ...argv);
      } catch (retryError) {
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
