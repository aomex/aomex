import { executeAtomicFlow, type AtomicFlow } from '../atomic/flow';
import { cloneHash, emptyHash, isHashValue, type HashValue } from '../atomic/hash';
import type { AtomicLocal } from '../atomic/script';
import {
  assertAtomicInvocation,
  guardAtomicLocal,
  normalizeAtomicResult,
} from '../atomic/script';
import { CacheAdapter } from '../cache-adapter';
import { i18n } from '../i18n';
import {
  cloneZSet,
  emptyZSet,
  isZSetValue,
  type ZSetValue,
  zAddItem,
  zRangeFirst,
  zRemRangeByRankItems,
  zRemRangeByScoreItems,
} from '../atomic/zset';

type MemoryValue = string | string[] | ZSetValue | HashValue;
type MemoryEntry = { value: MemoryValue; expires?: number };

export class CacheMemoryAdapter extends CacheAdapter {
  private data = new Map<string, MemoryEntry>();

  override async existsKey(key: string): Promise<boolean> {
    return this.getValueSync(key, 'any') !== null;
  }

  override async getValue(key: string): Promise<string | null> {
    const value = this.getValueSync(key, 'string');
    return value;
  }

  override async getAndDeleteValue(key: string): Promise<string | null> {
    const value = this.getValueSync(key, 'string');
    if (value === null) return null;
    this.data.delete(key);
    return value;
  }

  override async setValue(
    key: string,
    value: string,
    duration?: number,
  ): Promise<boolean> {
    return this.setValueSync(key, value, duration);
  }

  override async setNotExistValue(
    key: string,
    value: string,
    duration?: number,
  ): Promise<boolean> {
    // 对齐 Redis SET NX：list / zset 也算已存在，返回 false
    if (this.getValueSync(key, 'any') !== null) return false;
    return this.setValueSync(key, value, duration);
  }

  override async setExistValue(
    key: string,
    value: string,
    duration?: number,
  ): Promise<boolean> {
    // 与 existsKey 一致：过期视为不存在，不得复活键
    if (this.getValueSync(key, 'any') === null) return false;
    return this.setValueSync(key, value, duration);
  }

  override async leftPushValue(key: string, ...values: string[]): Promise<boolean> {
    let result = this.getValueSync(key, 'array');
    if (result === null) result = [];
    result.push(...values);
    this.setValueSync(key, result);
    return true;
  }

  override async rightPopValue(key: string): Promise<string | null> {
    let result = this.getValueSync(key, 'array');
    if (result === null || !result.length) return null;
    const popValue = result.pop()!;
    if (result.length) {
      this.setValueSync(key, result);
    } else {
      this.data.delete(key);
    }
    return popValue;
  }

  override async increaseValue(
    key: string,
    options?: CacheAdapter.IncreaseOptions,
  ): Promise<number> {
    if (options !== undefined) {
      if (options.durationOnIncrementMS !== undefined) {
        this.assertIncreaseDurationMS(options.durationOnIncrementMS);
      }
      if (options.durationOnCreateMS !== undefined) {
        this.assertIncreaseDurationMS(options.durationOnCreateMS);
      }
    }
    const next = this.changeInteger(key, 1);
    if (options === undefined) return next;
    if (options.durationOnIncrementMS !== undefined) {
      const entry = this.data.get(key)!;
      entry.expires = Date.now() + options.durationOnIncrementMS;
      return next;
    }
    if (next !== 1) return next;
    const entry = this.data.get(key)!;
    entry.expires = Date.now() + options.durationOnCreateMS;
    return next;
  }

  override async decreaseValue(key: string): Promise<number> {
    return this.changeInteger(key, -1);
  }

  override async deleteValue(key: string): Promise<boolean> {
    this.data.delete(key);
    return true;
  }

  override async deleteAllValues(): Promise<boolean> {
    this.data.clear();
    return true;
  }

  override async expireKey(key: string, duration: number): Promise<boolean> {
    const result = this.data.get(key);
    if (!result) return false;
    if (result.expires && result.expires < Date.now()) return false;
    result.expires = Date.now() + duration;
    return true;
  }

  override async ttlKey(key: string): Promise<number> {
    const result = this.data.get(key);
    if (!result) return -2;
    if (!result.expires) return -1;
    if (result.expires < Date.now()) return -2;
    return result.expires - Date.now();
  }

  protected getValueSync<T extends 'string' | 'array' | 'zset' | 'any'>(
    key: string,
    assertType: T,
  ):
    | (T extends 'any'
        ? MemoryValue
        : T extends 'string'
          ? string
          : T extends 'array'
            ? string[]
            : ZSetValue)
    | null {
    const result = this.data.get(key);
    if (!result) return null;
    if (result.expires && result.expires < Date.now()) return null;
    const value = result.value;

    let isValid = false;
    switch (assertType) {
      case 'string':
        isValid = typeof value === 'string';
        break;
      case 'array':
        isValid = Array.isArray(value);
        break;
      case 'zset':
        isValid = isZSetValue(value);
        break;
      case 'any':
        isValid = true;
        break;
    }

    if (!isValid) {
      throw new Error(i18n.t('wrong_type'));
    }

    return value as any;
  }

  protected setValueSync(key: string, value: MemoryValue, duration?: number): boolean {
    this.data.set(key, { value, expires: duration ? Date.now() + duration : undefined });
    return true;
  }

  /** 对齐 Redis INCR/DECR：只接受可选负号加十进制数字，只改 value，保留已有 TTL */
  protected changeInteger(key: string, delta: number): number {
    const result = this.getValueSync(key, 'string');
    if (result === null) {
      this.data.set(key, { value: String(delta) });
      return delta;
    }

    if (!/^-?\d+$/.test(result)) {
      throw new Error(i18n.t('not_integer'));
    }

    const value = Number(result);
    // 纯数字超长时 Number 得到 Infinity，不能写回缓存
    if (!Number.isFinite(value)) {
      throw new Error(i18n.t('not_integer'));
    }

    const next = value + delta;
    const entry = this.data.get(key)!;
    entry.value = String(next);
    return next;
  }

  /**
   * 在 KEYS 快照上解释流程：成功保留写入，抛错则恢复快照。
   */
  override async runAtomicScript(
    flow: AtomicFlow,
    keys: string[],
    argv: string[],
  ): Promise<string> {
    assertAtomicInvocation(flow, keys);
    const snapshot = this.snapshotKeys(keys);
    try {
      const store = guardAtomicLocal(keys, this.createAtomicLocal());
      return normalizeAtomicResult(executeAtomicFlow(flow, store, keys, argv));
    } catch (error) {
      this.restoreKeys(snapshot);
      throw error;
    }
  }

  protected createAtomicLocal(): AtomicLocal {
    return {
      get: (key) => this.getValueSync(key, 'string'),
      set: (key, value, px) => {
        this.setValueSync(key, value, px);
      },
      setNx: (key, value, px) => {
        if (this.getValueSync(key, 'any') !== null) return false;
        this.setValueSync(key, value, px);
        return true;
      },
      setXx: (key, value, px) => {
        if (this.getValueSync(key, 'any') === null) return false;
        this.setValueSync(key, value, px);
        return true;
      },
      del: (key) => {
        this.data.delete(key);
      },
      getDel: (key) => {
        const value = this.getValueSync(key, 'string');
        if (value === null) return null;
        this.data.delete(key);
        return value;
      },
      incr: (key) => this.changeInteger(key, 1),
      decr: (key) => this.changeInteger(key, -1),
      compareAndSet: (key, expect, value, px) => {
        const current = this.getValueSync(key, 'string');
        if (current !== expect) return false;
        this.setValueSync(key, value, px);
        return true;
      },
      compareAndDel: (key, expect) => {
        const current = this.getValueSync(key, 'string');
        if (current !== expect) return false;
        if (current === null) return true;
        this.data.delete(key);
        return true;
      },
      pttl: (key) => {
        const result = this.data.get(key);
        if (!result) return -2;
        if (!result.expires) return -1;
        if (result.expires < Date.now()) {
          this.data.delete(key);
          return -2;
        }
        return result.expires - Date.now();
      },
      pexpire: (key, px) => {
        const result = this.data.get(key);
        if (!result) return false;
        if (result.expires && result.expires < Date.now()) {
          this.data.delete(key);
          return false;
        }
        result.expires = Date.now() + px;
        return true;
      },
      zRemRangeByScore: (key, min, max) => {
        const current = this.getOrCreateZSet(key);
        if (!current) return 0;
        const { kept, removed } = zRemRangeByScoreItems(current.items, min, max);
        current.items = kept;
        this.pruneEmptyZSet(key, current);
        return removed;
      },
      zCard: (key) => {
        const current = this.getValueSync(key, 'zset');
        return current?.items.length ?? 0;
      },
      zAdd: (key, score, member) => {
        const current = this.getOrCreateZSet(key, true)!;
        const { items, added } = zAddItem(current.items, score, member);
        current.items = items;
        return added;
      },
      zRange: (key, start, stop) => {
        const current = this.getValueSync(key, 'zset');
        if (!current) return null;
        return zRangeFirst(current.items, start, stop);
      },
      zRemRangeByRank: (key, start, stop) => {
        const current = this.getOrCreateZSet(key);
        if (!current) return 0;
        const { kept, removed } = zRemRangeByRankItems(current.items, start, stop);
        current.items = kept;
        this.pruneEmptyZSet(key, current);
        return removed;
      },
      hGet: (key, field) => this.readHash(key)?.fields.get(field) ?? null,
      hSet: (key, field, value) => {
        const current = this.getOrCreateHash(key);
        current.fields.set(field, value);
      },
      hGetDel: (key, field) => {
        const current = this.readHash(key);
        if (!current || !current.fields.has(field)) return null;
        const value = current.fields.get(field)!;
        current.fields.delete(field);
        if (current.fields.size === 0) this.data.delete(key);
        return value;
      },
    };
  }

  protected getOrCreateZSet(key: string, create = false): ZSetValue | null {
    const existing = this.data.get(key);
    if (existing) {
      if (existing.expires && existing.expires < Date.now()) {
        this.data.delete(key);
      } else if (isZSetValue(existing.value)) {
        return existing.value;
      } else {
        throw new Error(i18n.t('wrong_type'));
      }
    }
    if (!create) return null;
    const zset = emptyZSet();
    this.data.set(key, { value: zset });
    return zset;
  }

  protected readHash(key: string): HashValue | null {
    const existing = this.data.get(key);
    if (!existing) return null;
    if (existing.expires && existing.expires < Date.now()) {
      this.data.delete(key);
      return null;
    }
    if (!isHashValue(existing.value)) {
      throw new Error(i18n.t('wrong_type'));
    }
    return existing.value;
  }

  protected getOrCreateHash(key: string): HashValue {
    const existing = this.readHash(key);
    if (existing) return existing;
    const hash = emptyHash();
    this.data.set(key, { value: hash });
    return hash;
  }

  protected pruneEmptyZSet(key: string, zset: ZSetValue): void {
    if (zset.items.length === 0) this.data.delete(key);
  }

  protected snapshotKeys(keys: readonly string[]): Map<string, MemoryEntry | null> {
    const snapshot = new Map<string, MemoryEntry | null>();
    for (const key of new Set(keys)) {
      const entry = this.data.get(key);
      if (!entry) {
        snapshot.set(key, null);
        continue;
      }
      snapshot.set(key, this.cloneEntry(entry));
    }
    return snapshot;
  }

  protected restoreKeys(snapshot: Map<string, MemoryEntry | null>): void {
    for (const [key, entry] of snapshot) {
      if (entry === null) {
        this.data.delete(key);
      } else {
        this.data.set(key, this.cloneEntry(entry));
      }
    }
  }

  protected cloneEntry(entry: MemoryEntry): MemoryEntry {
    if (Array.isArray(entry.value)) {
      return { value: [...entry.value], expires: entry.expires };
    }
    if (isZSetValue(entry.value)) {
      return { value: cloneZSet(entry.value), expires: entry.expires };
    }
    if (isHashValue(entry.value)) {
      return { value: cloneHash(entry.value), expires: entry.expires };
    }
    return { value: entry.value, expires: entry.expires };
  }
}
