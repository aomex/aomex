/** 内存适配器哈希品牌标记（不进 JSON / Object.keys） */
export const HASH_BRAND: unique symbol = Symbol('aomex.cache.hash');

/** 内存适配器中的哈希载荷。字段值是原始字符串 */
export type HashValue = {
  readonly [HASH_BRAND]: true;
  fields: Map<string, string>;
};

export function isHashValue(value: unknown): value is HashValue {
  return (
    !!value &&
    typeof value === 'object' &&
    (value as HashValue)[HASH_BRAND] === true &&
    (value as HashValue).fields instanceof Map
  );
}

export function emptyHash(): HashValue {
  return { [HASH_BRAND]: true, fields: new Map() };
}

export function cloneHash(hash: HashValue): HashValue {
  return { [HASH_BRAND]: true, fields: new Map(hash.fields) };
}

export function parseHashJson(value: string): Map<string, string> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error('wrong_type');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('wrong_type');
  }
  const fields = new Map<string, string>();
  for (const [key, item] of Object.entries(parsed)) {
    if (typeof item !== 'string') throw new Error('wrong_type');
    fields.set(key, item);
  }
  return fields;
}

export function stringifyHash(fields: ReadonlyMap<string, string>): string {
  return JSON.stringify(Object.fromEntries(fields));
}
