import { Buffer } from 'node:buffer';
import { Document, mongo, type FlattenMaps, type Require_id } from 'mongoose';
import {
  AnyOfField,
  ArrayField,
  type AnyField,
  MapField,
  ObjectField,
  TupleField,
} from '../field/field';
import type { MongooseDocument } from '../query/document';
import { MongooseSchema } from '../schema';

type JsonPrimitive = string | number | boolean | symbol | null | undefined | Date;

type JsonizeId<T> = T extends mongo.ObjectId | mongo.Decimal128 | mongo.UUID
  ? string
  : JsonizeValue<T>;

type JsonizeObject<T> = {
  [
    K in keyof T as K extends '_id' ? ('id' extends keyof T ? '_id' : 'id') : K
  ]: K extends '_id' ? JsonizeId<T[K]> : JsonizeValue<T[K]>;
};

type JsonizeRest<T extends readonly unknown[]> = T extends readonly [
  infer Head,
  ...infer Tail,
]
  ? [JsonizeValue<Head>, ...JsonizeRest<Tail>]
  : [];

type JsonizeValue<T> = T extends
  | mongo.ObjectId
  | mongo.Decimal128
  | mongo.UUID
  | mongo.Long
  | mongo.Binary
  | bigint
  | Buffer
  ? string
  : T extends JsonPrimitive
    ? T
    : T extends readonly [unknown, ...unknown[]]
      ? JsonizeRest<T>
      : T extends readonly (infer Item)[]
        ? JsonizeValue<Item>[]
        : T extends Map<unknown, infer Value>
          ? { [key: string]: JsonizeValue<Value> }
          : T extends object
            ? JsonizeObject<T>
            : T;

/**
 * 展开映射类型，让 `toMongooseOutput` 的 hover 直接看到字段，
 * 而不是停在 `JsonizeObject<...>`。`Date` 保持原类型。
 */
type PrettifyOutput<T> = T extends JsonPrimitive
  ? T
  : T extends readonly unknown[]
    ? number extends T['length']
      ? PrettifyOutput<T[number]>[]
      : { [I in keyof T]: PrettifyOutput<T[I]> }
    : T extends object
      ? { [K in keyof T]: PrettifyOutput<T[K]> } & {}
      : T;

/**
 * 把查询结果收成路由 output 形态：
 * `ObjectId` / `Decimal128` / `bigint` 变成字符串，`_id` 变成 `id`。
 */
export type Jsonize<T> = PrettifyOutput<JsonizeValue<T>>;

type OutputSource<T> =
  T extends MongooseDocument<infer R>
    ? FlattenMaps<Require_id<R>>
    : T extends Document<unknown, object, infer R>
      ? FlattenMaps<Require_id<R>>
      : T;

/** `toMongooseOutput` 的返回值类型，与 `mongooseOutput` 的路由形态对齐。 */
export type MongooseOutputValue<T> = T extends null | undefined
  ? null
  : T extends readonly (infer Item)[]
    ? MongooseOutputValue<Item>[]
    : Jsonize<OutputSource<NonNullable<T>>> | Extract<T, null>;

const isObjectId = (value: object): value is mongo.ObjectId =>
  value instanceof mongo.ObjectId ||
  ((value as { _bsontype?: string })._bsontype === 'ObjectId' &&
    typeof (value as { toHexString?: unknown }).toHexString === 'function' &&
    (value as { id?: unknown }).id != null);

const isDecimal128 = (value: object): value is mongo.Decimal128 =>
  value instanceof mongo.Decimal128 ||
  ((value as { _bsontype?: string })._bsontype === 'Decimal128' &&
    (value as { bytes?: unknown }).bytes != null);

const isUuid = (value: object): value is mongo.UUID => {
  if (value instanceof mongo.UUID) return true;
  const tagged = value as {
    _bsontype?: string;
    sub_type?: number;
    _subtype?: number;
    toString?: unknown;
  };
  if (tagged._bsontype === 'UUID') return true;
  const subtype = tagged.sub_type ?? tagged._subtype;
  const uuidSubtype =
    subtype === mongo.Binary.SUBTYPE_UUID || subtype === mongo.Binary.SUBTYPE_UUID_OLD;
  if (!uuidSubtype) return false;
  return (
    tagged._bsontype === 'Binary' ||
    value instanceof mongo.Binary ||
    (value as { constructor?: { name?: string } }).constructor?.name === 'UUID'
  );
};

const isBinary = (value: object): value is mongo.Binary =>
  value instanceof mongo.Binary ||
  ((value as { _bsontype?: string })._bsontype === 'Binary' &&
    (value as { buffer?: unknown }).buffer != null);

const isLong = (value: object): value is mongo.Long =>
  value instanceof mongo.Long ||
  ((value as { _bsontype?: string })._bsontype === 'Long' &&
    typeof (value as { low?: unknown }).low === 'number' &&
    typeof (value as { high?: unknown }).high === 'number');

const binaryBytes = (value: mongo.Binary): Uint8Array => {
  if (typeof value.value === 'function') {
    return value.value();
  }
  const buffer = value.buffer;
  const end =
    typeof value.position === 'number'
      ? Math.max(0, Math.min(value.position, buffer.length))
      : buffer.length;
  return buffer.subarray(0, end);
};

const bytesToBase64 = (value: Uint8Array): string =>
  Buffer.from(value).toString('base64');

const binaryToBase64 = (value: mongo.Binary): string => bytesToBase64(binaryBytes(value));

/** 用自有数据属性写入，避免 `__proto__` 改掉输出对象原型。 */
const assignOutputKey = (
  target: Record<string, unknown>,
  key: string,
  value: unknown,
): void => {
  Object.defineProperty(target, key, {
    value,
    enumerable: true,
    writable: true,
    configurable: true,
  });
};

const hasOwnId = (value: object): boolean =>
  Object.prototype.hasOwnProperty.call(value, 'id');

const toBigIntOutput = (value: unknown): unknown => {
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'number' && Number.isInteger(value)) return String(value);
  if (typeof value === 'object' && value != null && isLong(value))
    return value.toString();
  return toOutputValue(value);
};

const toOutputValue = (value: unknown): unknown => {
  if (value == null) return value;
  if (typeof value === 'bigint') return value.toString();
  if (typeof value !== 'object') return value;
  if (value instanceof Date) return value;
  if (Buffer.isBuffer(value)) return bytesToBase64(value);
  if (isUuid(value)) return value.toString();
  if (isBinary(value)) return binaryToBase64(value);
  if (isLong(value)) return value.toString();
  if (isObjectId(value)) return value.toHexString();
  if (isDecimal128(value)) return value.toString();
  if (value instanceof Document) {
    return toOutputRecord(
      value.toObject({ flattenMaps: true }) as Record<string, unknown>,
      fieldsOfDocument(value),
    );
  }
  if (value instanceof Map) {
    return toOutputMap(value);
  }
  if (Array.isArray(value)) {
    return value.map((item) => toOutputValue(item));
  }

  return toOutputRecord(value as Record<string, unknown>);
};

const fieldsOfDocument = (value: Document): Record<string, AnyField> | undefined =>
  MongooseSchema.fieldsOf(value.constructor as unknown as object);

const toOutputMap = (
  value: Map<unknown, unknown>,
  item?: AnyField,
): Record<string, unknown> => {
  const next: Record<string, unknown> = {};
  const remapId = ![...value.keys()].some((key) => String(key) === 'id');
  for (const [key, entry] of value) {
    const name = String(key);
    assignOutputKey(
      next,
      name === '_id' && remapId ? 'id' : name,
      item ? toOutputByField(entry, item) : toOutputValue(entry),
    );
  }
  return next;
};

const toOutputRecord = (
  input: Record<string, unknown>,
  fields?: Record<string, AnyField>,
): Record<string, unknown> => {
  const next: Record<string, unknown> = {};
  const remapId = !hasOwnId(input);
  for (const [key, item] of Object.entries(input)) {
    const field = fields?.[key];
    const converted = field ? toOutputByField(item, field) : toOutputValue(item);
    if (key === '_id') {
      assignOutputKey(next, remapId ? 'id' : '_id', converted);
      continue;
    }
    assignOutputKey(next, key, converted);
  }
  return next;
};

const toOutputByField = (value: unknown, field: AnyField): unknown => {
  if (value == null) return value;
  if (field.kind === 'bigint') {
    return toBigIntOutput(value);
  }
  const config = field.read();
  if (field instanceof ArrayField) {
    return Array.isArray(value)
      ? value.map((item) => toOutputByField(item, config.item!))
      : toOutputValue(value);
  }
  if (field instanceof TupleField) {
    if (!Array.isArray(value)) return toOutputValue(value);
    const items = config.items ?? [];
    return value.map((item, index) => {
      const member = items[index] ?? config.rest;
      return member ? toOutputByField(item, member) : toOutputValue(item);
    });
  }
  if (field instanceof ObjectField) {
    const plain =
      value instanceof Document
        ? (value.toObject({ flattenMaps: true }) as Record<string, unknown>)
        : value;
    if (plain == null || typeof plain !== 'object' || Array.isArray(plain)) {
      return toOutputValue(value);
    }
    const next = toOutputRecord(plain as Record<string, unknown>, config.properties);
    if (config.additional) {
      for (const [key, item] of Object.entries(next)) {
        if (config.properties?.[key] || key === 'id' || key === '_id') continue;
        assignOutputKey(next, key, toOutputByField(item, config.additional));
      }
    }
    return next;
  }
  if (field instanceof MapField) {
    if (value instanceof Map) return toOutputMap(value, config.mapValue);
    if (typeof value === 'object' && !Array.isArray(value)) {
      const next: Record<string, unknown> = {};
      for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
        assignOutputKey(next, key, toOutputByField(item, config.mapValue!));
      }
      return next;
    }
    return toOutputValue(value);
  }
  if (field instanceof AnyOfField) {
    return toOutputAnyOf(value, config.members ?? []);
  }
  return toOutputValue(value);
};

const toOutputAnyOf = (value: unknown, members: AnyField[]): unknown => {
  if (
    members.some((member) => member.kind === 'bigint') &&
    !members.some((member) => member.kind === 'number' || member.kind === 'int')
  ) {
    if (
      typeof value === 'bigint' ||
      (typeof value === 'number' && Number.isInteger(value)) ||
      (typeof value === 'object' && value != null && isLong(value))
    ) {
      return toBigIntOutput(value);
    }
  }
  for (const member of members) {
    if (member.kind === 'bigint') continue;
    if (member instanceof ObjectField && typeof value === 'object' && value != null) {
      return toOutputByField(value, member);
    }
    if (member instanceof ArrayField && Array.isArray(value)) {
      return toOutputByField(value, member);
    }
  }
  return toOutputValue(value);
};

export function toMongooseOutput<T extends readonly unknown[]>(
  data: T,
  model?: object,
): MongooseOutputValue<T>;
export function toMongooseOutput<T>(data: T, model?: object): MongooseOutputValue<T>;
/**
 * 把 mongoose 查询结果收成路由 `mongooseOutput` 所需的值。
 *
 * 支持 Document、lean 对象、数组和 `null`。返回普通对象，规则如下：
 * - `_id` 改为 `id`；对象上已有 `id` 时保留 `_id`
 * - `ObjectId` 转为 hex 字符串
 * - `Decimal128` 转为字符串
 * - `UUID` 转为字符串
 * - `bigint` / BSON `Long` 转为十进制字符串，便于 JSON 序列化
 * - lean 的 bigint 在安全整数内是 `number`，传入模型后也会收成字符串
 * - `Buffer` / BSON `Binary` 转为 Base64 字符串
 * - 嵌套对象、数组、`Map` 递归处理
 * - `Date` 保持原样
 * - 声明为业务字段的 `__v` 保留；`versionKey` 已关闭，普通文档不会带版本键
 *
 * 查询与 `ModelOutput` 仍使用 `_id`。聚合分组键 `_id` 不要走这个函数。
 */
export function toMongooseOutput(data: unknown, model?: object): unknown {
  if (data == null) return null;
  const fields = model ? MongooseSchema.fieldsOf(model) : undefined;
  if (Array.isArray(data)) {
    return data.map((item) =>
      fields && item != null && typeof item === 'object'
        ? toOutputRecord(
            item instanceof Document
              ? (item.toObject({ flattenMaps: true }) as Record<string, unknown>)
              : (item as Record<string, unknown>),
            fields,
          )
        : toOutputValue(item),
    );
  }
  if (fields && typeof data === 'object') {
    return toOutputRecord(
      data instanceof Document
        ? (data.toObject({ flattenMaps: true }) as Record<string, unknown>)
        : (data as Record<string, unknown>),
      fields,
    );
  }
  return toOutputValue(data);
}
