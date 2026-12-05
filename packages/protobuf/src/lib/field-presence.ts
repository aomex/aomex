import protobuf from 'protobufjs';

/**
 * 生成类型 / decode 规范化共用的「可缺省」规则。
 * - repeated / map：不可缺（空数组 / 空对象）
 * - proto2 required：不可缺
 * - oneof、proto3 `optional`、嵌套 message：可缺
 * - 其余标量 / enum：不可缺（decode 补默认值）
 */
export const isPresenceOptional = (field: protobuf.Field): boolean => {
  if (field.repeated || field.map) return false;
  if (field.required) return false;
  if (field.partOf) return true;
  if (field.resolvedType instanceof protobuf.Type) return true;
  return false;
};

const INT64_TYPES = new Set(['int64', 'uint64', 'sint64', 'fixed64', 'sfixed64']);

const FLOAT_TYPES = new Set(['double', 'float']);

const INT32_TYPES = new Set(['int32', 'uint32', 'sint32', 'fixed32', 'sfixed32']);

export const defaultScalarValue = (field: protobuf.Field): unknown => {
  if (field.map) return {};
  if (field.repeated) return [];
  if (field.resolvedType instanceof protobuf.Enum) return 0;
  if (field.resolvedType instanceof protobuf.Type) return undefined;
  if (field.type === 'string') return '';
  if (field.type === 'bool') return false;
  if (field.type === 'bytes') return Buffer.alloc(0);
  if (INT64_TYPES.has(field.type)) return '0';
  if (FLOAT_TYPES.has(field.type) || INT32_TYPES.has(field.type)) return 0;
  return null;
};
