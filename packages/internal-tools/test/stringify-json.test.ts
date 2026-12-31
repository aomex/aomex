import { Buffer } from 'node:buffer';
import { describe, expect, test } from 'vitest';
import { stringifyJSON } from '../src/stringify-json';

describe('stringifyJSON', () => {
  test('Buffer 与 Uint8Array 写成 Base64', () => {
    expect(stringifyJSON({ bin: Buffer.from('hi'), u8: new Uint8Array([1, 2]) })).toBe(
      JSON.stringify({
        bin: Buffer.from('hi').toString('base64'),
        u8: Buffer.from([1, 2]).toString('base64'),
      }),
    );
  });

  test('顶层 Buffer 不走默认 toJSON', () => {
    const buf = Buffer.from('hi');
    expect(JSON.stringify(buf)).toBe('{"type":"Buffer","data":[104,105]}');
    expect(stringifyJSON(buf)).toBe(JSON.stringify(buf.toString('base64')));
  });

  test('数组与嵌套对象里的 Buffer / bigint 同样编码', () => {
    expect(stringifyJSON([Buffer.from('a'), 2n])).toBe(
      JSON.stringify([Buffer.from('a').toString('base64'), '2']),
    );
    expect(stringifyJSON({ row: { bin: Buffer.from('a'), n: 1n } })).toBe(
      JSON.stringify({
        row: { bin: Buffer.from('a').toString('base64'), n: '1' },
      }),
    );
  });

  test('bigint 写成十进制字符串', () => {
    expect(stringifyJSON({ n: 9n })).toBe('{"n":"9"}');
    expect(stringifyJSON(9n)).toBe('"9"');
    expect(stringifyJSON(-9n)).toBe('"-9"');
    expect(stringifyJSON(0n)).toBe('"0"');
    expect(stringifyJSON(9007199254740993n)).toBe('"9007199254740993"');
  });

  test('Date 仍走自身 toJSON', () => {
    const at = new Date('2020-01-02T03:04:05.000Z');
    expect(stringifyJSON({ at })).toBe('{"at":"2020-01-02T03:04:05.000Z"}');
  });

  test('普通 JSON 值保持原样', () => {
    expect(stringifyJSON({ id: 1, ok: true, name: 'neo' })).toBe(
      '{"id":1,"ok":true,"name":"neo"}',
    );
    expect(stringifyJSON(null)).toBe('null');
    expect(stringifyJSON(undefined)).toBeUndefined();
  });

  test('space 与 JSON.stringify 第三参一致', () => {
    expect(stringifyJSON({ n: 9n }, 2)).toBe('{\n  "n": "9"\n}');
    expect(stringifyJSON({ n: 9n }, '\t')).toBe('{\n\t"n": "9"\n}');
  });

  test('顶层 Uint8Array 与空 Buffer 写成 Base64', () => {
    const u8 = new Uint8Array([1, 2]);
    expect(stringifyJSON(u8)).toBe(JSON.stringify(Buffer.from(u8).toString('base64')));
    expect(stringifyJSON(Buffer.alloc(0))).toBe(JSON.stringify(''));
  });

  test('DataView 不按 Uint8Array 编码', () => {
    const view = new DataView(new ArrayBuffer(2));
    expect(stringifyJSON({ view })).toBe(JSON.stringify({ view }));
  });
});
