import type { AtomicFlow } from './atomic/flow';
import { i18n } from './i18n';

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
  /**
   * 将 key 中的整数加一。
   * `durationOnCreateMS`：仅当加一结果为 `1` 才设置过期；之后再加一不刷新 TTL。
   * `durationOnIncrementMS`：每次加一都重设过期。
   * 未传选项时对齐 Redis `INCR`：只改数值。
   */
  abstract increaseValue(
    key: string,
    options?: CacheAdapter.IncreaseOptions,
  ): Promise<number>;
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

  /** 加一过期时长必须是非负整数毫秒，对齐 Redis `PEXPIRE`。 */
  protected assertIncreaseDurationMS(durationMS: number): void {
    if (!Number.isInteger(durationMS)) {
      throw new Error(i18n.t('not_integer'));
    }
    if (durationMS < 0) {
      throw new Error(i18n.t('not_integer'));
    }
  }
}

export namespace CacheAdapter {
  /** `increaseValue` 的过期选项，二者互斥。时长单位毫秒。 */
  export type IncreaseOptions =
    | { durationOnCreateMS: number; durationOnIncrementMS?: never }
    | { durationOnIncrementMS: number; durationOnCreateMS?: never };
}
