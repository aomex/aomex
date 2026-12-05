/**
 * 递归去掉对象上值为 `undefined` 的自有键（保留 Buffer / 数组元素中的 undefined 语义外的结构）。
 * 用于 validate 之后对齐 normalizeDecoded 的「optional 缺键」形态。
 */
export const stripUndefinedKeys = <T>(value: T): T => {
  if (value === null || typeof value !== 'object') return value;
  if (Buffer.isBuffer(value)) return value;
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedKeys(item)) as T;
  }
  const out: Record<string, unknown> = {};
  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (nested === undefined) continue;
    out[key] = stripUndefinedKeys(nested);
  }
  return out as T;
};
