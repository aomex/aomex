import { describe, expect, test } from 'vitest';
import {
  HASH_BRAND,
  cloneHash,
  emptyHash,
  isHashValue,
  parseHashJson,
  stringifyHash,
} from '../../src/atomic/hash';
import { emptyZSet, isZSetValue } from '../../src/atomic/zset';

describe('isHashValue / emptyHash / cloneHash', () => {
  test('品牌 Symbol 识别；其它类型和假品牌不是哈希', () => {
    const hash = emptyHash();
    expect(isHashValue(hash)).toBe(true);
    expect(hash.fields.size).toBe(0);
    expect(isHashValue(null)).toBe(false);
    expect(isHashValue(undefined)).toBe(false);
    expect(isHashValue('')).toBe(false);
    expect(isHashValue(0)).toBe(false);
    expect(isHashValue([])).toBe(false);
    expect(isHashValue({ fields: new Map() })).toBe(false);
    expect(isHashValue({ [HASH_BRAND]: false, fields: new Map() })).toBe(false);
    expect(isHashValue({ [HASH_BRAND]: true, fields: {} })).toBe(false);
    expect(isHashValue({ [HASH_BRAND]: true, fields: [] })).toBe(false);
    expect(isHashValue(emptyZSet())).toBe(false);
    expect(isZSetValue(emptyHash())).toBe(false);
  });

  test('cloneHash 拷贝字段表，改副本不影响原表', () => {
    const hash = emptyHash();
    hash.fields.set('a', '1');
    const cloned = cloneHash(hash);
    expect(isHashValue(cloned)).toBe(true);
    expect(cloned.fields).toEqual(new Map([['a', '1']]));
    cloned.fields.set('a', '2');
    cloned.fields.set('b', '3');
    expect(hash.fields).toEqual(new Map([['a', '1']]));
  });
});

describe('parseHashJson / stringifyHash', () => {
  test('往返保留空字段名、__proto__ 和转义字符', () => {
    const fields = new Map<string, string>([
      ['a', '1'],
      ['', ''],
      ['__proto__', 'p'],
      ['constructor', 'c'],
      ['toString', 't'],
      ['quote', 'a"b\\c\nd'],
      ['nul', '雪\u0000花'],
    ]);
    expect(parseHashJson(stringifyHash(fields))).toEqual(fields);
  });

  test('重复键保留后者', () => {
    expect(parseHashJson('{"a":"1","a":"2"}')).toEqual(new Map([['a', '2']]));
  });

  test('空对象是空哈希；非全字符串对象、数组和标量都拒绝', () => {
    expect(parseHashJson('{}')).toEqual(new Map());
    const bad = [
      '{',
      '[]',
      'null',
      '1',
      '"x"',
      'true',
      'false',
      '{"a":1}',
      '{"a":"1","b":2}',
      '{"a":null}',
      '{"a":true}',
      '{"a":{"b":"c"}}',
      '{"a":[]}',
    ];
    for (const raw of bad) {
      expect(() => parseHashJson(raw)).toThrow(/wrong_type/);
    }
  });
});
