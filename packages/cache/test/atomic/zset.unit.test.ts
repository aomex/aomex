import { describe, expect, test } from 'vitest';
import {
  ZSET_BRAND,
  cloneZSet,
  compareZSetItem,
  emptyZSet,
  isZSetValue,
  normalizeRank,
  normalizeRankRange,
  parseZSetJson,
  stringifyZSetItems,
  zAddItem,
  zRangeFirst,
  zRemRangeByRankItems,
  zRemRangeByScoreItems,
} from '../../src/atomic/zset';

describe('isZSetValue / emptyZSet / cloneZSet', () => {
  test('品牌 Symbol 识别；普通对象与假品牌不是 zset', () => {
    const z = emptyZSet();
    expect(isZSetValue(z)).toBe(true);
    expect(isZSetValue(null)).toBe(false);
    expect(isZSetValue(undefined)).toBe(false);
    expect(isZSetValue({ items: [] })).toBe(false);
    expect(isZSetValue({ __zset: 1, items: [] })).toBe(false);
    expect(isZSetValue({ [ZSET_BRAND]: false, items: [] })).toBe(false);
    expect(isZSetValue({ [ZSET_BRAND]: true, items: 'nope' })).toBe(false);
  });

  test('cloneZSet 深拷贝 items，保留品牌', () => {
    const z = emptyZSet();
    z.items.push({ score: 1, member: 'a' });
    const cloned = cloneZSet(z);
    expect(isZSetValue(cloned)).toBe(true);
    expect(cloned.items).toEqual([{ score: 1, member: 'a' }]);
    cloned.items[0]!.member = 'b';
    expect(z.items[0]!.member).toBe('a');
  });
});

describe('compareZSetItem', () => {
  test('先比 score，同分比 member 字典序', () => {
    expect(
      compareZSetItem({ score: 1, member: 'b' }, { score: 2, member: 'a' }),
    ).toBeLessThan(0);
    expect(
      compareZSetItem({ score: 2, member: 'a' }, { score: 1, member: 'b' }),
    ).toBeGreaterThan(0);
    expect(
      compareZSetItem({ score: 1, member: 'a' }, { score: 1, member: 'b' }),
    ).toBeLessThan(0);
    expect(compareZSetItem({ score: 1, member: 'a' }, { score: 1, member: 'a' })).toBe(0);
  });

  test('同分按 UTF-8 字节序，增补平面排在 U+FFFF 之后', () => {
    const bmp = '\uFFFF';
    const supplementary = '\u{10000}';
    expect(bmp < supplementary).toBe(false);
    expect(
      compareZSetItem({ score: 1, member: bmp }, { score: 1, member: supplementary }),
    ).toBeLessThan(0);
  });
});

describe('normalizeRank / normalizeRankRange', () => {
  test('正负下标与越界', () => {
    expect(normalizeRank(0, 3)).toBe(0);
    expect(normalizeRank(2, 3)).toBe(2);
    expect(normalizeRank(-1, 3)).toBe(2);
    expect(normalizeRank(-3, 3)).toBe(0);
    expect(normalizeRank(3, 3)).toBeNull();
    expect(normalizeRank(-4, 3)).toBeNull();
    expect(normalizeRank(1.5, 3)).toBeNull();
    expect(normalizeRank(0, 0)).toBeNull();
  });

  test('区间钳制：空集、倒置、越界、负下标', () => {
    expect(normalizeRankRange(0, 0, 0)).toBeNull();
    expect(normalizeRankRange(0, 0, 3)).toEqual({ from: 0, to: 0 });
    expect(normalizeRankRange(0, 2, 3)).toEqual({ from: 0, to: 2 });
    expect(normalizeRankRange(-1, -1, 3)).toEqual({ from: 2, to: 2 });
    expect(normalizeRankRange(-2, -1, 3)).toEqual({ from: 1, to: 2 });
    expect(normalizeRankRange(-10, 10, 3)).toEqual({ from: 0, to: 2 });
    expect(normalizeRankRange(2, 0, 3)).toBeNull();
    expect(normalizeRankRange(5, 6, 3)).toBeNull();
    expect(normalizeRankRange(1.5, 2, 3)).toBeNull();
    expect(normalizeRankRange(0, 1.5, 3)).toBeNull();
  });
});

describe('zAddItem / zRemRangeByScoreItems / zRangeFirst / zRemRangeByRankItems', () => {
  test('zAdd：新增返回 1，同 member 覆盖 score 返回 0，并按 score/member 排序', () => {
    let items: { score: number; member: string }[] = [];
    let r = zAddItem(items, 2, 'b');
    expect(r.added).toBe(1);
    items = r.items;
    r = zAddItem(items, 1, 'a');
    expect(r.added).toBe(1);
    items = r.items;
    expect(items.map((i) => i.member)).toEqual(['a', 'b']);
    r = zAddItem(items, 9, 'a');
    expect(r.added).toBe(0);
    expect(r.items.map((i) => `${i.member}:${i.score}`)).toEqual(['b:2', 'a:9']);
    r = zAddItem(r.items, 2, 'c');
    expect(r.items.map((i) => i.member)).toEqual(['b', 'c', 'a']);
  });

  test('zRemRangeByScore：闭区间 [min,max]，空删与全删', () => {
    const items = [
      { score: 1, member: 'a' },
      { score: 2, member: 'b' },
      { score: 3, member: 'c' },
    ];
    expect(zRemRangeByScoreItems(items, 2, 2)).toEqual({
      kept: [
        { score: 1, member: 'a' },
        { score: 3, member: 'c' },
      ],
      removed: 1,
    });
    expect(zRemRangeByScoreItems(items, 0, 10).removed).toBe(3);
    expect(zRemRangeByScoreItems(items, 10, 20).removed).toBe(0);
    expect(zRemRangeByScoreItems([], 0, 1)).toEqual({ kept: [], removed: 0 });
  });

  test('zRangeFirst：取区间首个；空/越界为 null', () => {
    const items = [
      { score: 1, member: 'a' },
      { score: 2, member: 'b' },
      { score: 3, member: 'c' },
    ];
    expect(zRangeFirst(items, 0, 0)).toBe('a');
    expect(zRangeFirst(items, 1, 2)).toBe('b');
    expect(zRangeFirst(items, -1, -1)).toBe('c');
    expect(zRangeFirst(items, 5, 5)).toBeNull();
    expect(zRangeFirst([], 0, 0)).toBeNull();
  });

  test('zRemRangeByRank：负下标裁剪；无交集不改', () => {
    const items = [
      { score: 1, member: 'a' },
      { score: 2, member: 'b' },
      { score: 3, member: 'c' },
      { score: 4, member: 'd' },
    ];
    expect(zRemRangeByRankItems(items, 0, -(2 + 1))).toEqual({
      kept: [
        { score: 3, member: 'c' },
        { score: 4, member: 'd' },
      ],
      removed: 2,
    });
    expect(zRemRangeByRankItems(items, 10, 20)).toEqual({ kept: items, removed: 0 });
    expect(zRemRangeByRankItems([], 0, 0)).toEqual({ kept: [], removed: 0 });
  });
});

describe('parseZSetJson / stringifyZSetItems', () => {
  test('往返与排序', () => {
    const raw = stringifyZSetItems([
      { score: 2, member: 'b' },
      { score: 1, member: 'a' },
    ]);
    expect(parseZSetJson(raw)).toEqual([
      { score: 1, member: 'a' },
      { score: 2, member: 'b' },
    ]);
  });

  test('非法 JSON 形态抛 wrong_type', () => {
    expect(() => parseZSetJson('"x"')).toThrow(/wrong_type/);
    expect(() => parseZSetJson('{}')).toThrow(/wrong_type/);
    expect(() => parseZSetJson('[1]')).toThrow(/wrong_type/);
    expect(() => parseZSetJson('[{"score":"1","member":"a"}]')).toThrow(/wrong_type/);
    expect(() => parseZSetJson('[{"score":1,"member":1}]')).toThrow(/wrong_type/);
    expect(() => parseZSetJson('[{"score":null,"member":"a"}]')).toThrow(/wrong_type/);
    expect(() => parseZSetJson('[{"score":NaN,"member":"a"}]')).toThrow();
    expect(() => parseZSetJson('[{"score":1}]')).toThrow(/wrong_type/);
  });
});
