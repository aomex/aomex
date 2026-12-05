import { describe, expect, test } from 'vitest';
import { stripUndefinedKeys } from '../src/lib/strip-undefined-keys';

describe('stripUndefinedKeys', () => {
  test('去掉顶层与嵌套 undefined，保留其它假值', () => {
    const buf = Buffer.from([1]);
    expect(
      stripUndefinedKeys({
        a: 1,
        b: undefined,
        c: {
          d: undefined,
          e: '',
          f: 0,
          g: false,
          h: null,
        },
        i: [1, undefined, { j: undefined, k: 2 }],
        blob: buf,
      }),
    ).toEqual({
      a: 1,
      c: { e: '', f: 0, g: false, h: null },
      i: [1, undefined, { k: 2 }],
      blob: buf,
    });
  });

  test('非对象原样返回', () => {
    expect(stripUndefinedKeys(null)).toBe(null);
    expect(stripUndefinedKeys(1)).toBe(1);
    expect(stripUndefinedKeys('x')).toBe('x');
  });
});
