import { Buffer } from 'node:buffer';

/** 有序集合成员（按 score 升序，score 相同时按 member 的 UTF-8 字节序，与 Redis 一致） */
export type ZSetItem = { score: number; member: string };

/** 内存适配器有序集合品牌标记（不进 JSON / Object.keys） */
export const ZSET_BRAND: unique symbol = Symbol('aomex.cache.zset');

/** 内存适配器中的有序集合载荷 */
export type ZSetValue = {
  readonly [ZSET_BRAND]: true;
  items: ZSetItem[];
};

export function isZSetValue(value: unknown): value is ZSetValue {
  return (
    !!value &&
    typeof value === 'object' &&
    (value as ZSetValue)[ZSET_BRAND] === true &&
    Array.isArray((value as ZSetValue).items)
  );
}

export function emptyZSet(): ZSetValue {
  return { [ZSET_BRAND]: true, items: [] };
}

export function cloneZSet(zset: ZSetValue): ZSetValue {
  return {
    [ZSET_BRAND]: true,
    items: zset.items.map((item) => ({ ...item })),
  };
}

export function compareZSetItem(a: ZSetItem, b: ZSetItem): number {
  if (a.score < b.score) return -1;
  if (a.score > b.score) return 1;
  return Buffer.compare(Buffer.from(a.member, 'utf8'), Buffer.from(b.member, 'utf8'));
}

/** 将 Redis 风格 rank（可负）规范到 `[0, length)`；越界返回 `null` */
export function normalizeRank(rank: number, length: number): number | null {
  if (!Number.isInteger(rank)) return null;
  const index = rank < 0 ? length + rank : rank;
  if (index < 0 || index >= length) return null;
  return index;
}

/**
 * 将 Redis `ZRANGE` 的 start/stop（可负）规范为闭区间 `[from, to]`。
 * 空集或完全越界时返回 `null`。
 */
export function normalizeRankRange(
  start: number,
  stop: number,
  length: number,
): { from: number; to: number } | null {
  if (length === 0) return null;
  if (!Number.isInteger(start) || !Number.isInteger(stop)) return null;
  let from = start < 0 ? length + start : start;
  let to = stop < 0 ? length + stop : stop;
  if (from < 0) from = 0;
  if (to >= length) to = length - 1;
  if (from > to || from >= length || to < 0) return null;
  return { from, to };
}

export function zRemRangeByScoreItems(
  items: ZSetItem[],
  min: number,
  max: number,
): { kept: ZSetItem[]; removed: number } {
  const kept = items.filter((item) => item.score < min || item.score > max);
  return { kept, removed: items.length - kept.length };
}

export function zAddItem(
  items: ZSetItem[],
  score: number,
  member: string,
): { items: ZSetItem[]; added: number } {
  const next = items.filter((item) => item.member !== member);
  const added = next.length === items.length ? 1 : 0;
  next.push({ score, member });
  next.sort(compareZSetItem);
  return { items: next, added };
}

export function zRangeFirst(
  items: ZSetItem[],
  start: number,
  stop: number,
): string | null {
  const range = normalizeRankRange(start, stop, items.length);
  if (!range) return null;
  return items[range.from]!.member;
}

export function zRemRangeByRankItems(
  items: ZSetItem[],
  start: number,
  stop: number,
): { kept: ZSetItem[]; removed: number } {
  const range = normalizeRankRange(start, stop, items.length);
  if (!range) return { kept: items, removed: 0 };
  const kept = items.filter((_, index) => index < range.from || index > range.to);
  return { kept, removed: items.length - kept.length };
}

export function parseZSetJson(value: string): ZSetItem[] {
  const parsed: unknown = JSON.parse(value);
  if (!Array.isArray(parsed)) throw new Error('wrong_type');
  const items: ZSetItem[] = [];
  for (const entry of parsed) {
    if (
      !entry ||
      typeof entry !== 'object' ||
      typeof (entry as ZSetItem).score !== 'number' ||
      typeof (entry as ZSetItem).member !== 'string' ||
      !Number.isFinite((entry as ZSetItem).score)
    ) {
      throw new Error('wrong_type');
    }
    items.push({
      score: (entry as ZSetItem).score,
      member: (entry as ZSetItem).member,
    });
  }
  items.sort(compareZSetItem);
  return items;
}

export function stringifyZSetItems(items: ZSetItem[]): string {
  return JSON.stringify(items);
}
