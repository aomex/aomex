import protobuf from 'protobufjs';
import { defaultScalarValue, isPresenceOptional } from './field-presence';

const INT64_TYPES = new Set(['int64', 'uint64', 'sint64', 'fixed64', 'sfixed64']);

const normalizeFieldValue = (raw: unknown, field: protobuf.Field): unknown => {
  if (field.map) {
    const src =
      raw && typeof raw === 'object' && !Array.isArray(raw)
        ? (raw as Record<string, unknown>)
        : {};
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(src)) {
      if (field.resolvedType instanceof protobuf.Type) {
        if (v == null) continue;
        out[k] = normalizeDecoded(v, field.resolvedType);
      } else {
        out[k] = coerceScalar(v, field);
      }
    }
    return out;
  }

  if (field.repeated) {
    const src = Array.isArray(raw) ? raw : [];
    if (field.resolvedType instanceof protobuf.Type) {
      return src
        .filter((item) => item != null)
        .map((item) =>
          normalizeDecoded(item as object, field.resolvedType as protobuf.Type),
        );
    }
    return src.map((item) => coerceScalar(item, field));
  }

  if (field.resolvedType instanceof protobuf.Type) {
    if (raw == null) return undefined;
    return normalizeDecoded(raw as object, field.resolvedType);
  }

  if (raw === undefined || raw === null) {
    return isPresenceOptional(field) ? undefined : defaultScalarValue(field);
  }

  return coerceScalar(raw, field);
};

const coerceScalar = (raw: unknown, field: protobuf.Field): unknown => {
  if (field.resolvedType instanceof protobuf.Enum) {
    return typeof raw === 'number' ? raw : Number(raw);
  }
  if (field.type === 'bytes') {
    if (Buffer.isBuffer(raw)) return raw;
    if (raw instanceof Uint8Array) return Buffer.from(raw);
    if (typeof raw === 'string') return Buffer.from(raw, 'base64');
    return Buffer.alloc(0);
  }
  if (field.type === 'string') return String(raw);
  if (field.type === 'bool') return Boolean(raw);
  if (INT64_TYPES.has(field.type)) return String(raw);
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
};

/**
 * 将 protobufjs `toObject` 结果收成与生成 interface 一致的纯数据：
 * - 只保留 schema 字段（去掉 oneof 虚拟键等）
 * - 嵌套 message 的 `null` → 缺省（对应 `field?: Msg`）
 * - 必填标量 / repeated / map 缺省时补默认值
 */
export const normalizeDecoded = (
  raw: object,
  type: protobuf.Type,
): Record<string, unknown> => {
  const src = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};

  for (const field of type.fieldsArray) {
    const key = field.name;
    const value = normalizeFieldValue(src[key], field);
    if (value === undefined) continue;
    out[key] = value;
  }

  return out;
};
