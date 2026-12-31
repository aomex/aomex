import { Buffer } from 'node:buffer';
import { types } from 'node:util';

/**
 * `JSON.stringify` 的 replacer。
 * `Buffer` 会先走 `toJSON()` 变成 `{ type, data }`，所以必须看 holder 上的原值。
 * `Date` 等已有 `toJSON()` 的类型保持原样。
 */
const jsonReplacer = function (
  this: { readonly [key: string]: unknown },
  key: string,
  value: unknown,
): unknown {
  const raw = this[key];
  if (Buffer.isBuffer(raw)) return raw.toString('base64');
  if (types.isUint8Array(raw)) return Buffer.from(raw).toString('base64');
  if (typeof raw === 'bigint') return raw.toString();
  return value;
};

/**
 * 把 JSON 值序列化成字符串。
 * `Buffer` / `Uint8Array` 写成 Base64，`bigint` 写成十进制字符串（如 `"9"`）。
 * `space` 与 `JSON.stringify` 第三参相同，供美化输出使用。
 */
export const stringifyJSON = (value: unknown, space?: string | number): string => {
  return JSON.stringify(value, jsonReplacer, space);
};
