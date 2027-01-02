import { Buffer } from 'node:buffer';
import { Decimal } from '@aomex/common';
import { Document, mongo, type FlattenMaps, type Require_id } from 'mongoose';
import {
  AnyOfField,
  ArrayField,
  type AnyAnyOfField,
  type AnyArrayField,
  type AnyField,
  type AnyMapField,
  type AnyObjectField,
  type AnyTupleField,
  MapField,
  ObjectField,
  TupleField,
} from '../field/field';
import type { mongooseDocumentBrand } from '../query/document';
import type { mongooseModelBrand } from '../query/model';
import { MongooseSchema } from '../schema';
import { i18n } from '../i18n';

type JsonPrimitive = string | number | boolean | symbol | null | undefined | Date;

type JsonizeObject<T> = {
  [
    K in keyof T as K extends '_id' ? ('id' extends keyof T ? '_id' : 'id') : K
  ]: JsonizeValue<T[K]>;
};

type JsonizeRest<T extends readonly unknown[]> = T extends readonly [
  infer Head,
  ...infer Tail,
]
  ? [JsonizeValue<Head>, ...JsonizeRest<Tail>]
  : [];

type OutputLeaf = JsonPrimitive | mongo.ObjectId | Decimal | Buffer | bigint;

type JsonizeValue<T> = T extends mongo.UUID
  ? string
  : T extends mongo.Long
    ? bigint
    : T extends mongo.Binary
      ? Buffer
      : T extends mongo.Decimal128
        ? Decimal
        : T extends OutputLeaf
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
 * 而不是停在 `JsonizeObject<...>`。`Date` / `ObjectId` / `Decimal` / `Buffer` / `bigint` 保持原类型。
 */
type PrettifyOutput<T> = T extends OutputLeaf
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
 * `ObjectId` / `Buffer` / `bigint` 保持原生类型，`Decimal128` 转为 `Decimal`，`UUID` 变成字符串，`_id` 变成 `id`。
 */
export type Jsonize<T> = PrettifyOutput<JsonizeValue<T>>;

type DocumentRaw<T> = T extends {
  readonly [mongooseDocumentBrand]: { raw: infer R };
}
  ? R
  : never;

type OutputSource<T> = [DocumentRaw<T>] extends [never]
  ? T extends Document<unknown, object, infer R>
    ? FlattenMaps<Require_id<R>>
    : T
  : FlattenMaps<Require_id<DocumentRaw<T>>>;

type MongooseOutputRest<T extends readonly unknown[]> = T extends readonly [
  infer Head,
  ...infer Tail,
]
  ? [MongooseOutputValue<Head>, ...MongooseOutputRest<Tail>]
  : [];

/** `toMongooseOutput` 的返回值类型，与 `mongooseOutput` 的路由形态对齐。 */
export type MongooseOutputValue<T> = T extends null | undefined
  ? null
  : [DocumentRaw<T>] extends [never]
    ? T extends Buffer
      ? Buffer
      : T extends readonly [unknown, ...unknown[]]
        ? MongooseOutputRest<T>
        : T extends readonly (infer Item)[]
          ? MongooseOutputValue<Item>[]
          : Jsonize<OutputSource<NonNullable<T>>> | Extract<T, null>
    : Jsonize<OutputSource<NonNullable<T>>> | Extract<T, null>;

type OutputModel = {
  readonly [mongooseModelBrand]: {
    fields: Record<string, AnyField>;
  };
};

type IsDocumentItem<T> = [T] extends [never]
  ? false
  : [DocumentRaw<NonNullable<T>>] extends [never]
    ? [NonNullable<T>] extends [Document]
      ? true
      : '$isDeleted' extends keyof NonNullable<T>
        ? true
        : false
    : true;

/** Document 已带模型字段，不能再传 `model`；lean 与普通对象仍可传。 */
type IsDocumentInput<T> = [NonNullable<T>] extends [readonly unknown[]]
  ? IsDocumentItem<NonNullable<T>[number]>
  : IsDocumentItem<T>;

type OutputLeafInput =
  | string
  | number
  | boolean
  | bigint
  | symbol
  | Date
  | Buffer
  | mongo.ObjectId
  | mongo.Decimal128
  | Decimal
  | mongo.UUID
  | mongo.Binary
  | mongo.Long
  | Map<unknown, unknown>;

/** 普通对象、lean、`toObject()` 结果必须带模型；Document 可从构造器取字段表。 */
type NeedsOutputModel<T> = [T] extends [null | undefined]
  ? false
  : T extends null | undefined
    ? NeedsOutputModel<Exclude<T, null | undefined>>
    : T extends readonly (infer Item)[]
      ? NeedsOutputModel<Item>
      : IsDocumentItem<T> extends true
        ? false
        : T extends OutputLeafInput
          ? false
          : T extends object
            ? true
            : false;

type OutputModelArgs<T> =
  IsDocumentInput<T> extends true
    ? []
    : true extends NeedsOutputModel<T>
      ? [model: OutputModel]
      : [model?: OutputModel];

type FieldsOfModel<M> = M extends {
  readonly [mongooseModelBrand]: { fields: infer Fields };
}
  ? Fields extends Record<string, AnyField>
    ? Fields
    : never
  : never;

type RouteFields<Fields> = 'id' extends keyof Fields
  ? Fields
  : { [K in keyof Fields as K extends '_id' ? 'id' : K]: Fields[K] };

type KeepNullish<V, R> =
  (Exclude<V, null | undefined> extends never ? never : R) | Extract<V, null | undefined>;

type ArrayItemField<F> =
  F extends ArrayField<infer _T, infer Item, infer _Flags> ? Item : AnyField;

type TupleItemsField<F> =
  F extends TupleField<infer _T, infer _P, infer Items, infer _R, infer _Flags>
    ? Items
    : readonly AnyField[];

type TupleRestField<F> =
  F extends TupleField<infer _T, infer _P, infer _I, infer Rest, infer _Flags>
    ? Rest
    : undefined;

type ObjectPropsField<F> =
  F extends ObjectField<infer _T, infer Props, infer _A, infer _Flags>
    ? Props
    : Record<string, AnyField>;

type ObjectAdditionalField<F> =
  F extends ObjectField<infer _T, infer _P, infer Additional, infer _Flags>
    ? Additional
    : undefined;

type MapValueField<F> =
  F extends MapField<infer _T, infer Value, infer _Flags> ? Value : AnyField;

type AnyOfMembersField<F> =
  F extends AnyOfField<infer _T, infer Members, infer _Flags>
    ? Members
    : readonly AnyField[];

type ApplyModelFieldValue<V, F> = F extends { kind: 'bigint' }
  ? KeepNullish<V, bigint>
  : F extends AnyArrayField
    ? KeepNullish<
        V,
        NonNullable<V> extends readonly (infer ItemValue)[]
          ? ApplyModelFieldValue<ItemValue, ArrayItemField<F>>[]
          : NonNullable<V>
      >
    : F extends AnyTupleField
      ? KeepNullish<
          V,
          NonNullable<V> extends readonly unknown[]
            ? ApplyModelTuple<NonNullable<V>, TupleItemsField<F>, TupleRestField<F>>
            : NonNullable<V>
        >
      : F extends AnyObjectField
        ? KeepNullish<
            V,
            NonNullable<V> extends object
              ? ApplyModelFields<
                  NonNullable<V>,
                  ObjectPropsField<F>,
                  ObjectAdditionalField<F>
                >
              : NonNullable<V>
          >
        : F extends AnyMapField
          ? KeepNullish<
              V,
              NonNullable<V> extends object
                ? {
                    [K in keyof NonNullable<V>]: ApplyModelFieldValue<
                      NonNullable<V>[K],
                      MapValueField<F>
                    >;
                  }
                : NonNullable<V>
            >
          : F extends AnyAnyOfField
            ? KeepNullish<V, ApplyModelAnyOf<NonNullable<V>, AnyOfMembersField<F>>>
            : V;

type ApplyModelTuple<
  V extends readonly unknown[],
  Items extends readonly AnyField[],
  Rest extends AnyField | undefined,
> = V extends readonly [infer Head, ...infer Tail]
  ? Items extends readonly [infer Item, ...infer Next]
    ? [
        Item extends AnyField ? ApplyModelFieldValue<Head, Item> : Head,
        ...ApplyModelTuple<Tail, Next extends readonly AnyField[] ? Next : [], Rest>,
      ]
    : Rest extends AnyField
      ? [ApplyModelFieldValue<Head, Rest>, ...ApplyModelFieldValue<Tail[number], Rest>[]]
      : [Head, ...Tail]
  : [];

type ApplyModelAnyOf<V, Members> = Members extends readonly [infer Head, ...infer Tail]
  ? Head extends AnyField
    ? ApplyModelFieldValue<V, Head> | ApplyModelAnyOf<V, Tail>
    : ApplyModelAnyOf<V, Tail>
  : never;

type ApplyModelFields<V, Fields, Additional = undefined> = V extends object
  ? {
      [K in keyof V]: K extends keyof Fields
        ? ApplyModelFieldValue<V[K], Fields[K]>
        : Additional extends AnyField
          ? ApplyModelFieldValue<V[K], Additional>
          : V[K];
    } & {}
  : V;

type ApplyModelOutputRest<
  T extends readonly unknown[],
  M extends OutputModel,
> = T extends readonly [infer Head, ...infer Tail]
  ? [ApplyModelOutput<Head, M>, ...ApplyModelOutputRest<Tail, M>]
  : [];

type ApplyModelOutput<T, M extends OutputModel> = [T] extends [null | undefined]
  ? null
  : T extends null | undefined
    ? null
    : T extends Buffer
      ? Buffer
      : T extends OutputLeafInput
        ? MongooseOutputValue<T>
        : T extends readonly [unknown, ...unknown[]]
          ? ApplyModelOutputRest<T, M>
          : T extends readonly (infer Item)[]
            ? ApplyModelOutput<Item, M>[]
            : PrettifyOutput<
                ApplyModelFields<
                  Exclude<MongooseOutputValue<T>, null>,
                  RouteFields<FieldsOfModel<M>>
                >
              >;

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

const binaryToBuffer = (value: mongo.Binary): Buffer => Buffer.from(binaryBytes(value));

const toObjectIdOutput = (value: object): mongo.ObjectId =>
  value instanceof mongo.ObjectId
    ? value
    : mongo.ObjectId.createFromHexString((value as mongo.ObjectId).toHexString());

const longToBigInt = (value: mongo.Long): bigint =>
  typeof value.toBigInt === 'function' ? value.toBigInt() : BigInt(value.toString());

/**
 * 把 `Decimal128` 收成 `Decimal`。
 * `Decimal.toJSON()` 是十进制字符串，不必再改 BSON 实例的 `toJSON`。
 */
const toDecimalOutput = (value: object): Decimal => {
  const source =
    value instanceof mongo.Decimal128
      ? value
      : mongo.Decimal128.fromString(String(value));
  return new Decimal(source.toString());
};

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
  if (typeof value === 'bigint') return value;
  if (typeof value === 'number' && Number.isInteger(value)) return BigInt(value);
  if (typeof value === 'object' && value != null && isLong(value))
    return longToBigInt(value);
  return toOutputValue(value);
};

const toOutputValue = (value: unknown): unknown => {
  if (value == null) return value;
  if (typeof value === 'bigint') return value;
  if (typeof value !== 'object') return value;
  if (value instanceof Date) return value;
  if (Buffer.isBuffer(value)) return value;
  if (isUuid(value)) return value.toString();
  if (isBinary(value)) return binaryToBuffer(value);
  if (isLong(value)) return longToBigInt(value);
  if (isObjectId(value)) return toObjectIdOutput(value);
  if (isDecimal128(value)) return toDecimalOutput(value);
  if (Decimal.isDecimal(value)) return value;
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
  const member = pickAnyOfMember(value, members);
  if (member) return toOutputByField(value, member);
  return toOutputValue(value);
};

const isObjectLike = (value: unknown): value is Record<string, unknown> | Document =>
  value instanceof Document ||
  (typeof value === 'object' && value != null && isPlainObject(value));

const matchesBigIntShape = (value: unknown): boolean =>
  typeof value === 'bigint' ||
  (typeof value === 'number' && Number.isInteger(value)) ||
  (typeof value === 'object' && value != null && isLong(value));

const matchesFieldShape = (value: unknown, field: AnyField): boolean => {
  if (value == null) return true;
  if (field.kind === 'bigint') return matchesBigIntShape(value);
  if (field instanceof ArrayField) {
    if (!Array.isArray(value)) return false;
    const item = field.read().item;
    return !item || value.every((entry) => matchesFieldShape(entry, item));
  }
  if (field instanceof TupleField) return matchesTupleShape(value, field);
  if (field instanceof ObjectField) return isObjectLike(value);
  if (field instanceof MapField) {
    if (value instanceof Map) return true;
    if (!isObjectLike(value) || value instanceof Document) return false;
    const mapValue = field.read().mapValue;
    return (
      !mapValue ||
      Object.values(value as Record<string, unknown>).every((entry) =>
        matchesFieldShape(entry, mapValue),
      )
    );
  }
  if (field instanceof AnyOfField) {
    return (field.read().members ?? []).some((member) =>
      matchesFieldShape(value, member),
    );
  }
  switch (field.kind) {
    case 'string':
      return typeof value === 'string';
    case 'number':
    case 'int':
      return typeof value === 'number';
    case 'boolean':
      return typeof value === 'boolean';
    case 'date':
      return value instanceof Date;
    case 'buffer':
      return (
        Buffer.isBuffer(value) ||
        (typeof value === 'object' && value != null && isBinary(value))
      );
    case 'decimal128':
      return typeof value === 'object' && value != null && isDecimal128(value);
    case 'objectId':
      return typeof value === 'object' && value != null && isObjectId(value);
    case 'uuid':
      return (
        typeof value === 'string' ||
        (typeof value === 'object' && value != null && isUuid(value))
      );
    case 'literal':
      return value === field.read().literal;
    default:
      return true;
  }
};

const matchesTupleShape = (value: unknown, field: TupleField): boolean => {
  if (!Array.isArray(value)) return false;
  const items = field.read().items ?? [];
  const rest = field.read().rest;
  if (rest) {
    if (value.length < items.length) return false;
  } else if (items.length > 0 && value.length !== items.length) {
    return false;
  }
  for (let index = 0; index < value.length; ++index) {
    const member = items[index] ?? rest;
    if (member && !matchesFieldShape(value[index], member)) return false;
  }
  return true;
};

const scoreObjectMatch = (value: object, field: ObjectField): number => {
  const plain =
    value instanceof Document
      ? (value.toObject({ flattenMaps: true }) as Record<string, unknown>)
      : (value as Record<string, unknown>);
  const properties = field.read().properties ?? {};
  const additional = field.read().additional;
  let score = 0;
  for (const key of Object.keys(plain)) {
    if (key in properties) score += 3;
    else if (key === 'id' || key === '_id') score += 1;
    else if (additional) score += 1;
    else score -= 3;
  }
  return score;
};

const pickAnyOfMember = (value: unknown, members: AnyField[]): AnyField | undefined => {
  const matched = members.filter(
    (member) => member.kind !== 'bigint' && matchesFieldShape(value, member),
  );
  if (matched.length <= 1) return matched[0];

  const objects = matched.filter(
    (member): member is ObjectField => member instanceof ObjectField,
  );
  if (objects.length > 1 && isObjectLike(value)) {
    let best = objects[0]!;
    let bestScore = scoreObjectMatch(value as object, best);
    for (const candidate of objects.slice(1)) {
      const score = scoreObjectMatch(value as object, candidate);
      if (score > bestScore) {
        best = candidate;
        bestScore = score;
      }
    }
    return best;
  }

  const objectMember = objects[0];
  const mapMember = matched.find((member) => member instanceof MapField);
  if (objectMember && mapMember && isObjectLike(value)) {
    return scoreObjectMatch(value as object, objectMember) > 0 ? objectMember : mapMember;
  }

  const tupleMember = matched.find((member) => member instanceof TupleField);
  if (tupleMember) return tupleMember;
  return matched[0];
};

/**
 * 把 mongoose 查询结果收成路由 `mongooseOutput` 所需的值。
 *
 * 支持 Document、lean 对象、数组和 `null`。普通对象、lean、`toObject()` 必须传入模型；
 * Document 可省略，字段表从文档构造器读取。返回普通对象，规则如下：
 * - `_id` 改为 `id`；对象上已有 `id` 时保留 `_id`
 * - `ObjectId` 保持实例；带 `_bsontype` 的 ObjectId 收成真正的实例
 * - `Decimal128` 转为 `Decimal`；已是 `Decimal` 的值保持原样
 * - `UUID` 转为字符串
 * - `bigint` 保持 `bigint`；BSON `Long` 收成 `bigint`
 * - lean 的 bigint 在安全整数内是 `number`，传入模型后也会收成 `bigint`
 * - `Buffer` 保持 `Buffer`；BSON `Binary` 收成 `Buffer`
 * - 嵌套对象、数组、`Map` 递归处理
 * - `Date` 保持原样
 * - 声明为业务字段的 `__v` 保留；`versionKey` 已关闭，普通文档不会带版本键
 *
 * 查询与 `ModelOutput` 仍使用 `_id`。聚合分组键 `_id` 不要走这个函数。
 * 传入 Document 或其数组时不要传 `model`：文档构造函数已经带上字段。
 */
export function toMongooseOutput<
  T extends readonly unknown[],
  M extends OutputModel | undefined = undefined,
>(
  data: T,
  ...args: OutputModelArgs<T> extends [model: OutputModel]
    ? [model: Exclude<M, undefined>]
    : OutputModelArgs<T> extends []
      ? []
      : [model?: Exclude<M, undefined>]
): [M] extends [OutputModel] ? ApplyModelOutput<T, M> : MongooseOutputValue<T>;
export function toMongooseOutput<T, M extends OutputModel | undefined = undefined>(
  data: T,
  ...args: OutputModelArgs<T> extends [model: OutputModel]
    ? [model: Exclude<M, undefined>]
    : OutputModelArgs<T> extends []
      ? []
      : [model?: Exclude<M, undefined>]
): [M] extends [OutputModel] ? ApplyModelOutput<T, M> : MongooseOutputValue<T>;
export function toMongooseOutput(data: unknown, model?: OutputModel): unknown {
  const documentOnly =
    data instanceof Document ||
    (Array.isArray(data) &&
      data.length > 0 &&
      data.every((item) => item == null || item instanceof Document));
  const fields = model ? MongooseSchema.fieldsOf(model) : undefined;
  if (model && !fields && !documentOnly) {
    throw new Error(i18n.t('invalid_model'));
  }
  if (data == null) return null;
  if (data instanceof Document) return toOutputValue(data);
  if (needsOutputModel(data) && model == null) {
    throw new Error(i18n.t('plain_object_requires_model'));
  }
  if (Array.isArray(data)) {
    return data.map((item) =>
      item instanceof Document ? toOutputValue(item) : toOutputRoot(item, fields),
    );
  }
  return toOutputRoot(data, fields);
}

const toOutputRoot = (data: unknown, fields?: Record<string, AnyField>): unknown => {
  if (fields && typeof data === 'object' && data != null && isPlainObject(data)) {
    return toOutputRecord(data as Record<string, unknown>, fields);
  }
  return toOutputValue(data);
};

const isPlainObject = (value: object): boolean =>
  Object.prototype.toString.call(value) === '[object Object]' &&
  !(value instanceof Document) &&
  !isObjectId(value) &&
  !isDecimal128(value) &&
  !isUuid(value) &&
  !isBinary(value) &&
  !isLong(value);

const needsOutputModel = (value: unknown): boolean => {
  if (value == null || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some((item) => needsOutputModel(item));
  if (value instanceof Document) return false;
  if (value instanceof Date) return false;
  if (Buffer.isBuffer(value)) return false;
  if (value instanceof Map) return false;
  return isPlainObject(value);
};
