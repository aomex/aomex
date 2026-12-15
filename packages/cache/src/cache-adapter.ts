import type { AtomicFlow } from './atomic-flow';

export abstract class CacheAdapter {
  async connect() {}

  async disconnect() {}

  abstract existsKey(key: string): Promise<boolean>;
  abstract getValue(key: string): Promise<string | null>;
  /**
   * 原子地获取并删除（对齐 Redis GETDEL）。
   * 并发调用时只有一方能拿到值，其余得到 `null`。
   */
  abstract getAndDeleteValue(key: string): Promise<string | null>;
  abstract setValue(key: string, value: string, durationMS?: number): Promise<boolean>;
  abstract setNotExistValue(
    key: string,
    value: string,
    durationMS?: number,
  ): Promise<boolean>;
  /**
   * 仅当 key 已存在时写入（对齐 Redis `SET … XX`）。
   * 不存在或已过期时不得创建该 key，返回 `false`。
   */
  abstract setExistValue(
    key: string,
    value: string,
    durationMS?: number,
  ): Promise<boolean>;
  abstract deleteValue(key: string): Promise<boolean>;
  abstract deleteAllValues(): Promise<boolean>;
  abstract increaseValue(key: string): Promise<number>;
  abstract decreaseValue(key: string): Promise<number>;
  abstract expireKey(key: string, durationMS: number): Promise<boolean>;
  abstract ttlKey(key: string): Promise<number>;
  abstract leftPushValue(key: string, ...values: string[]): Promise<boolean>;
  abstract rightPopValue(key: string): Promise<string | null>;
  /**
   * 执行多键原子流程：整段成功提交，抛错则回滚（Redis Lua / SQLite 事务 / 内存快照）。
   * `keys.length` 必须等于 `flow.numKeys`；返回文本结果。
   */
  abstract runAtomicScript(
    flow: AtomicFlow,
    keys: string[],
    argv: string[],
  ): Promise<string>;
}
