import { i18n } from '../i18n';

/**
 * 原子脚本内的同步存储视图（对齐 Redis 字符串、哈希、有序集合常用原语）。
 * 仅可操作调用方传入的 `KEYS`；访问未声明键会抛错。
 *
 * 值均为适配器原始字符串（与 `increment` 一致，**不**走 `Caching` 的 JSON 编码）。
 */
export type AtomicLocal = {
  get(key: string): string | null;
  /** 写入；`px` 为过期毫秒，省略则永不过期（覆盖已有 TTL） */
  set(key: string, value: string, px?: number): void;
  setNx(key: string, value: string, px?: number): boolean;
  setXx(key: string, value: string, px?: number): boolean;
  del(key: string): void;
  /** 原子获取并删除 */
  getDel(key: string): string | null;
  incr(key: string): number;
  decr(key: string): number;
  /**
   * 当前值严格等于 `expect`（原始字符串）时写入 `value`。
   * 键不存在仅当 `expect === null` 时视为匹配并可创建。
   */
  compareAndSet(key: string, expect: string | null, value: string, px?: number): boolean;
  /** 当前值严格等于 `expect` 时删除；键不存在仅当 `expect === null` */
  compareAndDel(key: string, expect: string | null): boolean;
  /** `-2` 不存在，`-1` 无 TTL，否则剩余毫秒 */
  pttl(key: string): number;
  pexpire(key: string, px: number): boolean;
  /** 哈希字段；键或字段不存在为 `null`。键不是哈希时抛错 */
  hGet(key: string, field: string): string | null;
  /** 写入哈希字段。不存在则创建哈希；已有键保留 TTL */
  hSet(key: string, field: string, value: string): void;
  /**
   * 取走哈希字段并删除。字段不存在为 `null`。
   * 删掉最后一个字段时整键删除（对齐 Redis `HDEL`）。
   */
  hGetDel(key: string, field: string): string | null;
  /** 按 score 删除 `[min, max]` 内成员，返回删除数量 */
  zRemRangeByScore(key: string, min: number, max: number): number;
  /** 有序集合基数；键不存在为 `0` */
  zCard(key: string): number;
  /**
   * 写入单个 score+member；同 member 则更新 score。
   * 返回新增成员数（`1` 新建，`0` 更新）。
   */
  zAdd(key: string, score: number, member: string): number;
  /**
   * `ZRANGE` 后取区间内**第一个** member；空区间为 `null`。
   * `start`/`stop` 支持负下标（与 Redis 一致）。
   */
  zRange(key: string, start: number, stop: number): string | null;
  /** 按 rank 删除 `[start, stop]`，返回删除数量；支持负下标 */
  zRemRangeByRank(key: string, start: number, stop: number): number;
};

/** 调用前校验 `numKeys` 与键数量 */
export function assertAtomicInvocation(
  script: { readonly numKeys: number },
  keys: readonly string[],
): void {
  assertAtomicNumKeys(script.numKeys);
  if (keys.length !== script.numKeys) {
    throw new Error(
      i18n.t('atomic_keys_mismatch', {
        expected: String(script.numKeys),
        actual: String(keys.length),
      }),
    );
  }
}

export function assertAtomicNumKeys(numKeys: number): void {
  if (!Number.isInteger(numKeys) || numKeys < 0) {
    throw new Error(i18n.t('atomic_num_keys_invalid', { numKeys: String(numKeys) }));
  }
}

export function normalizeAtomicResult(result: unknown): string {
  if (typeof result === 'string') return result;
  throw new Error(i18n.t('atomic_result_invalid'));
}

/**
 * 为 `AtomicLocal` 加上 KEYS 白名单；未声明键一律拒绝。
 */
export function guardAtomicLocal(
  allowedKeys: readonly string[],
  impl: AtomicLocal,
): AtomicLocal {
  const allowed = new Set(allowedKeys);
  const check = (key: string): void => {
    if (!allowed.has(key)) {
      throw new Error(i18n.t('atomic_key_not_allowed', { key }));
    }
  };
  return {
    get(key) {
      check(key);
      return impl.get(key);
    },
    set(key, value, px) {
      check(key);
      impl.set(key, value, px);
    },
    setNx(key, value, px) {
      check(key);
      return impl.setNx(key, value, px);
    },
    setXx(key, value, px) {
      check(key);
      return impl.setXx(key, value, px);
    },
    del(key) {
      check(key);
      impl.del(key);
    },
    getDel(key) {
      check(key);
      return impl.getDel(key);
    },
    incr(key) {
      check(key);
      return impl.incr(key);
    },
    decr(key) {
      check(key);
      return impl.decr(key);
    },
    compareAndSet(key, expect, value, px) {
      check(key);
      return impl.compareAndSet(key, expect, value, px);
    },
    compareAndDel(key, expect) {
      check(key);
      return impl.compareAndDel(key, expect);
    },
    pttl(key) {
      check(key);
      return impl.pttl(key);
    },
    pexpire(key, px) {
      check(key);
      return impl.pexpire(key, px);
    },
    hGet(key, field) {
      check(key);
      return impl.hGet(key, field);
    },
    hSet(key, field, value) {
      check(key);
      impl.hSet(key, field, value);
    },
    hGetDel(key, field) {
      check(key);
      return impl.hGetDel(key, field);
    },
    zRemRangeByScore(key, min, max) {
      check(key);
      return impl.zRemRangeByScore(key, min, max);
    },
    zCard(key) {
      check(key);
      return impl.zCard(key);
    },
    zAdd(key, score, member) {
      check(key);
      return impl.zAdd(key, score, member);
    },
    zRange(key, start, stop) {
      check(key);
      return impl.zRange(key, start, stop);
    },
    zRemRangeByRank(key, start, stop) {
      check(key);
      return impl.zRemRangeByRank(key, start, stop);
    },
  };
}
