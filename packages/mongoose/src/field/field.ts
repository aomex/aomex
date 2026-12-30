import { enumLikeToRanges, type EnumLike, type LiteralValue } from '@aomex/common';
import type { Buffer } from 'node:buffer';
import { mongo } from 'mongoose';
import type {
  DefaultFieldFlags,
  FieldFlags,
  FieldTable,
  FieldToken,
  FlagDefault,
  FlagNullable,
  FlagOptional,
  FlagRequired,
  HashAlgorithmArg,
  InferField,
  InferFieldTable,
  IpVersionArg,
  NormalizeFieldTable,
  NormalizeFieldToken,
  NumberEnumArg,
  NumberEnumValues,
  StringEnumArg,
  StringEnumValues,
  StringShapeKind,
} from './types';

type MutableFlags = {
  -readonly [K in keyof FieldFlags]: FieldFlags[K];
};

/** 任意标记的字段实例，供类型层判断；不要写成裸 `MongooseField`，否则 optional 等会匹配失败。 */
export type AnyField = MongooseField<any, any>;
/** 任意标记的数组字段。裸 `ArrayField` 会落到默认 flags，optional / nullable 匹配失败。 */
export type AnyArrayField = ArrayField<any, any, any>;
/** 任意标记的元组字段。 */
export type AnyTupleField = TupleField<any, any, any, any, any>;
/** 任意标记的对象字段。 */
export type AnyObjectField = ObjectField<any, any, any, any>;
/** 任意标记的 Map 字段。 */
export type AnyMapField = MapField<any, any, any>;
/** 任意标记的组合器字段。 */
export type AnyAnyOfField = AnyOfField<any, any, any>;

/** 模型字段基类。链式方法返回新实例，避免复用时互相改配置。 */
export abstract class MongooseField<
  T = unknown,
  Flags extends FieldFlags = DefaultFieldFlags,
> {
  declare readonly _type: T;
  declare readonly _flags: Flags;

  kind: string;

  protected config: {
    required: boolean;
    nullable: boolean;
    defaultValue: unknown;
    hasDefault: boolean;
  };

  constructor(kind: string) {
    this.kind = kind;
    this.config = {
      required: true,
      nullable: false,
      defaultValue: undefined,
      hasDefault: false,
    };
  }

  optional(): MongooseField<T, FlagOptional<Flags>> {
    const next = this.clone();
    next.config.required = false;
    return next as unknown as MongooseField<T, FlagOptional<Flags>>;
  }

  required(): MongooseField<T, FlagRequired<Flags>> {
    const next = this.clone();
    next.config.required = true;
    return next as unknown as MongooseField<T, FlagRequired<Flags>>;
  }

  nullable(): MongooseField<T, FlagNullable<Flags>> {
    const next = this.clone();
    next.config.nullable = true;
    return next as unknown as MongooseField<T, FlagNullable<Flags>>;
  }

  default(value: T | (() => T)): MongooseField<T, FlagDefault<Flags>> {
    const next = this.clone();
    next.config.defaultValue = value;
    next.config.hasDefault = true;
    next.config.required = false;
    return next as unknown as MongooseField<T, FlagDefault<Flags>>;
  }

  /** 运行时读取字段配置，供入库映射和生成校验器。 */
  read(): FieldConfig {
    return this.config as FieldConfig;
  }

  protected clone(): this {
    const next = Object.create(Object.getPrototypeOf(this)) as this;
    Object.assign(next, this);
    next.config = { ...this.config };
    this.copyOwn(next);
    return next;
  }

  protected copyOwn(_next: this): void {}
}

export type FieldConfig = {
  required: boolean;
  nullable: boolean;
  defaultValue: unknown;
  hasDefault: boolean;
  enumValues?: readonly (string | number)[];
  shape?: StringShapeKind;
  ipVersion?: IpVersionArg;
  hashAlgorithm?: HashAlgorithmArg;
  min?: number | Date;
  max?: number | Date;
  minLength?: number;
  maxLength?: number;
  match?: RegExp;
  item?: MongooseField;
  items?: MongooseField[];
  rest?: MongooseField;
  members?: MongooseField[];
  properties?: Record<string, MongooseField>;
  additional?: MongooseField;
  mapValue?: MongooseField;
  literal?: LiteralValue;
};

export class StringField<
  T = string,
  Flags extends FieldFlags = DefaultFieldFlags,
  Shape extends StringShapeKind | undefined = undefined,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'string';
  declare readonly _shape: Shape;
  declare protected config: FieldConfig;

  constructor() {
    super('string');
  }

  enum<const R extends readonly [string, ...string[]]>(
    ranges: R,
  ): StringField<R[number], Flags, Shape>;
  enum<const E extends StringEnumArg & EnumLike>(
    enumeration: E,
  ): StringField<Extract<StringEnumValues<E>, string>, Flags, Shape>;
  enum(rangesOrEnum: StringEnumArg): StringField<string, Flags, Shape> {
    const next = this.clone() as StringField<string, Flags, Shape>;
    next.config.enumValues = Array.isArray(rangesOrEnum)
      ? [...rangesOrEnum]
      : enumLikeToRanges(rangesOrEnum as EnumLike);
    return next;
  }

  shape(kind: 'email'): StringField<T, Flags, 'email'>;
  shape(kind: 'url'): StringField<T, Flags, 'url'>;
  shape(kind: 'ulid'): StringField<T, Flags, 'ulid'>;
  shape(kind: 'ip', version: IpVersionArg): StringField<T, Flags, 'ip'>;
  shape(kind: 'hash', algorithm: HashAlgorithmArg): StringField<T, Flags, 'hash'>;
  shape(
    kind: StringShapeKind,
    extra?: IpVersionArg | HashAlgorithmArg,
  ): StringField<T, Flags, StringShapeKind> {
    const next = this.clone() as StringField<T, Flags, StringShapeKind>;
    next.config.shape = kind;
    if (kind === 'ip') {
      next.config.ipVersion = extra as IpVersionArg;
    }
    if (kind === 'hash') {
      next.config.hashAlgorithm = extra as HashAlgorithmArg;
    }
    return next;
  }

  minLength(length: number): StringField<T, Flags, Shape> {
    const next = this.clone() as StringField<T, Flags, Shape>;
    next.config.minLength = length;
    return next;
  }

  maxLength(length: number): StringField<T, Flags, Shape> {
    const next = this.clone() as StringField<T, Flags, Shape>;
    next.config.maxLength = length;
    return next;
  }

  match(pattern: RegExp): StringField<T, Flags, Shape> {
    const next = this.clone() as StringField<T, Flags, Shape>;
    next.config.match = pattern;
    return next;
  }

  override optional(): StringField<T, FlagOptional<Flags>, Shape> {
    return super.optional() as StringField<T, FlagOptional<Flags>, Shape>;
  }

  override required(): StringField<T, FlagRequired<Flags>, Shape> {
    return super.required() as StringField<T, FlagRequired<Flags>, Shape>;
  }

  override nullable(): StringField<T, FlagNullable<Flags>, Shape> {
    return super.nullable() as StringField<T, FlagNullable<Flags>, Shape>;
  }

  override default(value: T | (() => T)): StringField<T, FlagDefault<Flags>, Shape> {
    return super.default(value) as StringField<T, FlagDefault<Flags>, Shape>;
  }
}

export class NumberField<
  T = number,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'number';
  declare protected config: FieldConfig;

  constructor() {
    super('number');
  }

  enum<const R extends readonly [number, ...number[]]>(
    ranges: R,
  ): NumberField<R[number], Flags>;
  enum<const E extends EnumLike>(
    enumeration: E,
  ): NumberField<Extract<NumberEnumValues<E>, number>, Flags>;
  enum(rangesOrEnum: NumberEnumArg): NumberField<number, Flags> {
    const next = this.clone() as NumberField<number, Flags>;
    next.config.enumValues = Array.isArray(rangesOrEnum)
      ? [...rangesOrEnum]
      : enumLikeToRanges(rangesOrEnum as EnumLike);
    return next;
  }

  min(value: number): NumberField<T, Flags> {
    const next = this.clone() as NumberField<T, Flags>;
    next.config.min = value;
    return next;
  }

  max(value: number): NumberField<T, Flags> {
    const next = this.clone() as NumberField<T, Flags>;
    next.config.max = value;
    return next;
  }

  override optional(): NumberField<T, FlagOptional<Flags>> {
    return super.optional() as NumberField<T, FlagOptional<Flags>>;
  }

  override required(): NumberField<T, FlagRequired<Flags>> {
    return super.required() as NumberField<T, FlagRequired<Flags>>;
  }

  override nullable(): NumberField<T, FlagNullable<Flags>> {
    return super.nullable() as NumberField<T, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): NumberField<T, FlagDefault<Flags>> {
    return super.default(value) as NumberField<T, FlagDefault<Flags>>;
  }
}

export class IntField<
  T = number,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'int';
  declare protected config: FieldConfig;

  constructor() {
    super('int');
  }

  enum<const R extends readonly [number, ...number[]]>(
    ranges: R,
  ): IntField<R[number], Flags>;
  enum<const E extends EnumLike>(
    enumeration: E,
  ): IntField<Extract<NumberEnumValues<E>, number>, Flags>;
  enum(rangesOrEnum: NumberEnumArg): IntField<number, Flags> {
    const next = this.clone() as IntField<number, Flags>;
    next.config.enumValues = Array.isArray(rangesOrEnum)
      ? [...rangesOrEnum]
      : enumLikeToRanges(rangesOrEnum as EnumLike);
    return next;
  }

  override optional(): IntField<T, FlagOptional<Flags>> {
    return super.optional() as IntField<T, FlagOptional<Flags>>;
  }

  override required(): IntField<T, FlagRequired<Flags>> {
    return super.required() as IntField<T, FlagRequired<Flags>>;
  }

  override nullable(): IntField<T, FlagNullable<Flags>> {
    return super.nullable() as IntField<T, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): IntField<T, FlagDefault<Flags>> {
    return super.default(value) as IntField<T, FlagDefault<Flags>>;
  }
}

export class BooleanField<
  T = boolean,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'boolean';

  constructor() {
    super('boolean');
  }

  override optional(): BooleanField<T, FlagOptional<Flags>> {
    return super.optional() as BooleanField<T, FlagOptional<Flags>>;
  }

  override required(): BooleanField<T, FlagRequired<Flags>> {
    return super.required() as BooleanField<T, FlagRequired<Flags>>;
  }

  override nullable(): BooleanField<T, FlagNullable<Flags>> {
    return super.nullable() as BooleanField<T, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): BooleanField<T, FlagDefault<Flags>> {
    return super.default(value) as BooleanField<T, FlagDefault<Flags>>;
  }
}

export class DateField<
  T = Date,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'date';
  declare protected config: FieldConfig;

  constructor() {
    super('date');
  }

  min(value: Date): DateField<T, Flags> {
    const next = this.clone() as DateField<T, Flags>;
    next.config.min = value;
    return next;
  }

  max(value: Date): DateField<T, Flags> {
    const next = this.clone() as DateField<T, Flags>;
    next.config.max = value;
    return next;
  }

  override optional(): DateField<T, FlagOptional<Flags>> {
    return super.optional() as DateField<T, FlagOptional<Flags>>;
  }

  override required(): DateField<T, FlagRequired<Flags>> {
    return super.required() as DateField<T, FlagRequired<Flags>>;
  }

  override nullable(): DateField<T, FlagNullable<Flags>> {
    return super.nullable() as DateField<T, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): DateField<T, FlagDefault<Flags>> {
    return super.default(value) as DateField<T, FlagDefault<Flags>>;
  }
}

export class BufferField<
  T = Buffer,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'buffer';

  constructor() {
    super('buffer');
  }

  override optional(): BufferField<T, FlagOptional<Flags>> {
    return super.optional() as BufferField<T, FlagOptional<Flags>>;
  }

  override required(): BufferField<T, FlagRequired<Flags>> {
    return super.required() as BufferField<T, FlagRequired<Flags>>;
  }

  override nullable(): BufferField<T, FlagNullable<Flags>> {
    return super.nullable() as BufferField<T, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): BufferField<T, FlagDefault<Flags>> {
    return super.default(value) as BufferField<T, FlagDefault<Flags>>;
  }
}

export class BigIntField<
  T = bigint,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'bigint';
  declare protected config: FieldConfig;

  constructor() {
    super('bigint');
  }

  override optional(): BigIntField<T, FlagOptional<Flags>> {
    return super.optional() as BigIntField<T, FlagOptional<Flags>>;
  }

  override required(): BigIntField<T, FlagRequired<Flags>> {
    return super.required() as BigIntField<T, FlagRequired<Flags>>;
  }

  override nullable(): BigIntField<T, FlagNullable<Flags>> {
    return super.nullable() as BigIntField<T, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): BigIntField<T, FlagDefault<Flags>> {
    return super.default(value) as BigIntField<T, FlagDefault<Flags>>;
  }
}

export class Decimal128Field<
  T = mongo.Decimal128,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'decimal128';
  declare protected config: FieldConfig;

  constructor() {
    super('decimal128');
  }

  override default(value: T | (() => T)): Decimal128Field<T, FlagDefault<Flags>>;
  override default(value: string | number): Decimal128Field<T, FlagDefault<Flags>>;
  override default(
    value: T | string | number | (() => T),
  ): Decimal128Field<T, FlagDefault<Flags>> {
    const next = this.clone() as Decimal128Field<T, FlagDefault<Flags>>;
    next.config.defaultValue =
      typeof value === 'function'
        ? value
        : value instanceof mongo.Decimal128
          ? value
          : mongo.Decimal128.fromString(String(value));
    next.config.hasDefault = true;
    next.config.required = false;
    return next;
  }

  override optional(): Decimal128Field<T, FlagOptional<Flags>> {
    return super.optional() as Decimal128Field<T, FlagOptional<Flags>>;
  }

  override required(): Decimal128Field<T, FlagRequired<Flags>> {
    return super.required() as Decimal128Field<T, FlagRequired<Flags>>;
  }

  override nullable(): Decimal128Field<T, FlagNullable<Flags>> {
    return super.nullable() as Decimal128Field<T, FlagNullable<Flags>>;
  }
}

export class ObjectIdField<
  T = mongo.ObjectId,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'objectId';

  constructor() {
    super('objectId');
  }

  override default(value: T | (() => T)): ObjectIdField<T, FlagDefault<Flags>>;
  override default(value: string): ObjectIdField<T, FlagDefault<Flags>>;
  override default(value: T | string | (() => T)): ObjectIdField<T, FlagDefault<Flags>> {
    const next = this.clone() as ObjectIdField<T, FlagDefault<Flags>>;
    next.config.defaultValue =
      typeof value === 'function'
        ? value
        : typeof value === 'string'
          ? mongo.ObjectId.createFromHexString(value)
          : value;
    next.config.hasDefault = true;
    next.config.required = false;
    return next;
  }

  override optional(): ObjectIdField<T, FlagOptional<Flags>> {
    return super.optional() as ObjectIdField<T, FlagOptional<Flags>>;
  }

  override required(): ObjectIdField<T, FlagRequired<Flags>> {
    return super.required() as ObjectIdField<T, FlagRequired<Flags>>;
  }

  override nullable(): ObjectIdField<T, FlagNullable<Flags>> {
    return super.nullable() as ObjectIdField<T, FlagNullable<Flags>>;
  }
}

export class UuidField<
  T = mongo.UUID,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'uuid';

  constructor() {
    super('uuid');
  }

  override optional(): UuidField<T, FlagOptional<Flags>> {
    return super.optional() as UuidField<T, FlagOptional<Flags>>;
  }

  override required(): UuidField<T, FlagRequired<Flags>> {
    return super.required() as UuidField<T, FlagRequired<Flags>>;
  }

  override nullable(): UuidField<T, FlagNullable<Flags>> {
    return super.nullable() as UuidField<T, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): UuidField<T, FlagDefault<Flags>> {
    return super.default(value) as UuidField<T, FlagDefault<Flags>>;
  }
}

export class LiteralField<
  T extends LiteralValue = LiteralValue,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'literal';
  declare protected config: FieldConfig;

  constructor(value: T) {
    super('literal');
    this.config.literal = value;
  }

  protected override copyOwn(next: this): void {
    next.config.literal = this.config.literal;
  }

  override optional(): LiteralField<T, FlagOptional<Flags>> {
    return super.optional() as LiteralField<T, FlagOptional<Flags>>;
  }

  override required(): LiteralField<T, FlagRequired<Flags>> {
    return super.required() as LiteralField<T, FlagRequired<Flags>>;
  }

  override nullable(): LiteralField<T, FlagNullable<Flags>> {
    return super.nullable() as LiteralField<T, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): LiteralField<T, FlagDefault<Flags>> {
    return super.default(value) as LiteralField<T, FlagDefault<Flags>>;
  }
}

export class ArrayField<
  T = unknown[],
  Item extends AnyField = AnyField,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'array';
  declare protected config: FieldConfig;

  constructor(item: Item) {
    super('array');
    this.config.item = item;
  }

  protected override copyOwn(next: this): void {
    next.config.item = this.config.item;
  }

  override optional(): ArrayField<T, Item, FlagOptional<Flags>> {
    return super.optional() as ArrayField<T, Item, FlagOptional<Flags>>;
  }

  override required(): ArrayField<T, Item, FlagRequired<Flags>> {
    return super.required() as ArrayField<T, Item, FlagRequired<Flags>>;
  }

  override nullable(): ArrayField<T, Item, FlagNullable<Flags>> {
    return super.nullable() as ArrayField<T, Item, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): ArrayField<T, Item, FlagDefault<Flags>> {
    return super.default(value) as ArrayField<T, Item, FlagDefault<Flags>>;
  }
}

export class TupleField<
  T = unknown[],
  Prefix = undefined,
  Items extends readonly AnyField[] = AnyField[],
  Rest extends AnyField | undefined = undefined,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'tuple';
  declare protected config: FieldConfig;

  constructor(items: Items, rest?: Rest) {
    super('tuple');
    this.config.items = [...items];
    this.config.rest = rest;
  }

  rest<R extends FieldToken>(
    item: R,
  ): TupleField<
    [...Extract<T, readonly unknown[]>, ...InferField<NormalizeFieldToken<R>>[]],
    Prefix,
    Items,
    NormalizeFieldToken<R>,
    Flags
  > {
    const next = this.clone() as TupleField<
      [...Extract<T, readonly unknown[]>, ...InferField<NormalizeFieldToken<R>>[]],
      Prefix,
      Items,
      NormalizeFieldToken<R>,
      Flags
    >;
    next.config.rest = normalizeFieldToken(item);
    return next;
  }

  protected override copyOwn(next: this): void {
    next.config.items = this.config.items ? [...this.config.items] : undefined;
    next.config.rest = this.config.rest;
  }

  override optional(): TupleField<T, Prefix, Items, Rest, FlagOptional<Flags>> {
    return super.optional() as TupleField<T, Prefix, Items, Rest, FlagOptional<Flags>>;
  }

  override required(): TupleField<T, Prefix, Items, Rest, FlagRequired<Flags>> {
    return super.required() as TupleField<T, Prefix, Items, Rest, FlagRequired<Flags>>;
  }

  override nullable(): TupleField<T, Prefix, Items, Rest, FlagNullable<Flags>> {
    return super.nullable() as TupleField<T, Prefix, Items, Rest, FlagNullable<Flags>>;
  }

  override default(
    value: T | (() => T),
  ): TupleField<T, Prefix, Items, Rest, FlagDefault<Flags>> {
    return super.default(value) as TupleField<T, Prefix, Items, Rest, FlagDefault<Flags>>;
  }
}

export class ObjectField<
  T = object,
  Props extends object = Record<string, AnyField>,
  Additional extends AnyField | undefined = undefined,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'object';
  declare protected config: FieldConfig;

  constructor(properties: Props) {
    super('object');
    this.config.properties = properties as Record<string, AnyField>;
  }

  additional<A extends FieldToken>(
    value: A,
  ): ObjectField<
    T & { [K: string]: InferField<NormalizeFieldToken<A>> | T[keyof T] },
    Props,
    NormalizeFieldToken<A>,
    Flags
  > {
    const next = this.clone() as ObjectField<
      T & { [K: string]: InferField<NormalizeFieldToken<A>> | T[keyof T] },
      Props,
      NormalizeFieldToken<A>,
      Flags
    >;
    next.config.additional = normalizeFieldToken(value);
    return next;
  }

  protected override copyOwn(next: this): void {
    next.config.properties = this.config.properties
      ? { ...this.config.properties }
      : undefined;
    next.config.additional = this.config.additional;
  }

  override optional(): ObjectField<T, Props, Additional, FlagOptional<Flags>> {
    return super.optional() as ObjectField<T, Props, Additional, FlagOptional<Flags>>;
  }

  override required(): ObjectField<T, Props, Additional, FlagRequired<Flags>> {
    return super.required() as ObjectField<T, Props, Additional, FlagRequired<Flags>>;
  }

  override nullable(): ObjectField<T, Props, Additional, FlagNullable<Flags>> {
    return super.nullable() as ObjectField<T, Props, Additional, FlagNullable<Flags>>;
  }

  override default(
    value: T | (() => T),
  ): ObjectField<T, Props, Additional, FlagDefault<Flags>> {
    return super.default(value) as ObjectField<T, Props, Additional, FlagDefault<Flags>>;
  }
}

export class MapField<
  T = Map<string, unknown>,
  Value extends AnyField = AnyField,
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'map';
  declare protected config: FieldConfig;

  constructor(value: Value) {
    super('map');
    this.config.mapValue = value;
  }

  protected override copyOwn(next: this): void {
    next.config.mapValue = this.config.mapValue;
  }

  override optional(): MapField<T, Value, FlagOptional<Flags>> {
    return super.optional() as MapField<T, Value, FlagOptional<Flags>>;
  }

  override required(): MapField<T, Value, FlagRequired<Flags>> {
    return super.required() as MapField<T, Value, FlagRequired<Flags>>;
  }

  override nullable(): MapField<T, Value, FlagNullable<Flags>> {
    return super.nullable() as MapField<T, Value, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): MapField<T, Value, FlagDefault<Flags>> {
    return super.default(value) as MapField<T, Value, FlagDefault<Flags>>;
  }
}

export class AnyOfField<
  T = unknown,
  Members extends readonly AnyField[] = AnyField[],
  Flags extends FieldFlags = DefaultFieldFlags,
> extends MongooseField<T, Flags> {
  declare readonly kind: 'anyOf';
  declare protected config: FieldConfig;

  constructor(members: Members) {
    super('anyOf');
    this.config.members = [...members];
  }

  protected override copyOwn(next: this): void {
    next.config.members = this.config.members ? [...this.config.members] : undefined;
  }

  override optional(): AnyOfField<T, Members, FlagOptional<Flags>> {
    return super.optional() as AnyOfField<T, Members, FlagOptional<Flags>>;
  }

  override required(): AnyOfField<T, Members, FlagRequired<Flags>> {
    return super.required() as AnyOfField<T, Members, FlagRequired<Flags>>;
  }

  override nullable(): AnyOfField<T, Members, FlagNullable<Flags>> {
    return super.nullable() as AnyOfField<T, Members, FlagNullable<Flags>>;
  }

  override default(value: T | (() => T)): AnyOfField<T, Members, FlagDefault<Flags>> {
    return super.default(value) as AnyOfField<T, Members, FlagDefault<Flags>>;
  }
}

export declare namespace MongooseField {
  type Infer<T> = InferField<T>;
  type HasDefault<T> =
    T extends MongooseField<any, infer Flags>
      ? Flags extends { hasDefault: true }
        ? true
        : false
      : false;
  type HasNull<T> =
    T extends MongooseField<any, infer Flags>
      ? Flags extends { nullable: true }
        ? true
        : false
      : false;
  type HasOptional<T> =
    T extends MongooseField<any, infer Flags>
      ? Flags extends { optional: true }
        ? true
        : false
      : false;
  type IsRequired<T> = T extends FieldTable
    ? true
    : true extends MongooseField.HasOptional<T>
      ? false
      : true extends MongooseField.HasNull<T>
        ? false
        : true extends MongooseField.HasDefault<T>
          ? false
          : T extends AnyOfField<any, infer Members, any>
            ? MembersAllRequired<Members>
            : true;
}

type MembersAllRequired<Members> = Members extends readonly [infer Head, ...infer Tail]
  ? true extends MongooseField.IsRequired<Head>
    ? MembersAllRequired<Tail>
    : false
  : true;

export const isField = (value: unknown): value is MongooseField =>
  value instanceof MongooseField;

export const isFieldTable = (value: unknown): value is FieldTable => {
  if (!value || typeof value !== 'object' || Array.isArray(value) || isField(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

export const normalizeFieldToken = (token: FieldToken): MongooseField => {
  if (isField(token)) {
    return token;
  }
  return new ObjectField(normalizeFieldTable(token as FieldTable));
};

export const normalizeFieldTable = (
  table: Record<string, FieldToken>,
): Record<string, MongooseField> => {
  const result: Record<string, MongooseField> = {};
  for (const key of Object.keys(table)) {
    result[key] = normalizeFieldToken(table[key]!);
  }
  return result;
};

type ArrayItemToken<T extends FieldToken> = NormalizeFieldToken<T>;

type TupleItems<T extends readonly FieldToken[]> = {
  [I in keyof T]: NormalizeFieldToken<T[I]>;
};

type AnyOfMembers<T extends readonly FieldToken[]> = {
  [I in keyof T]: NormalizeFieldToken<T[I]>;
};

class FieldFactory {
  string(): StringField {
    return new StringField();
  }

  number(): NumberField {
    return new NumberField();
  }

  int(): IntField {
    return new IntField();
  }

  boolean(): BooleanField {
    return new BooleanField();
  }

  date(): DateField {
    return new DateField();
  }

  buffer(): BufferField {
    return new BufferField();
  }

  bigint(): BigIntField {
    return new BigIntField();
  }

  decimal128(): Decimal128Field {
    return new Decimal128Field();
  }

  objectId(): ObjectIdField {
    return new ObjectIdField();
  }

  uuid(): UuidField {
    return new UuidField();
  }

  literal<const T extends LiteralValue>(value: T): LiteralField<T> {
    return new LiteralField(value);
  }

  array<T extends AnyField>(item: T): ArrayField<InferField<T>[], T>;
  array<T extends FieldTable>(
    item: T,
  ): ArrayField<InferFieldTable<T>[], NormalizeFieldToken<T>>;
  array<T extends FieldToken>(item: T): ArrayField<InferField<T>[], ArrayItemToken<T>> {
    return new ArrayField(normalizeFieldToken(item) as ArrayItemToken<T>);
  }

  tuple<const T extends readonly [FieldToken, ...FieldToken[]]>(
    items: T,
  ): TupleField<
    { -readonly [I in keyof T]: InferField<T[I]> },
    { -readonly [I in keyof T]: InferField<T[I]> },
    TupleItems<T>,
    undefined
  > {
    return new TupleField(
      items.map((item) => normalizeFieldToken(item)) as unknown as TupleItems<T>,
    ) as TupleField<
      { -readonly [I in keyof T]: InferField<T[I]> },
      { -readonly [I in keyof T]: InferField<T[I]> },
      TupleItems<T>,
      undefined
    >;
  }

  object<T extends FieldTable>(
    properties: T,
  ): ObjectField<InferFieldTable<T>, NormalizeFieldTable<T>, undefined> {
    return new ObjectField(normalizeFieldTable(properties) as NormalizeFieldTable<T>);
  }

  record<T extends FieldToken>(
    value: T,
  ): ObjectField<{ [K: string]: InferField<T> }, {}, NormalizeFieldToken<T>> {
    return new ObjectField({}).additional(value) as ObjectField<
      { [K: string]: InferField<T> },
      {},
      NormalizeFieldToken<T>
    >;
  }

  map<T extends FieldToken>(
    value: T,
  ): MapField<Map<string, InferField<T>>, NormalizeFieldToken<T>> {
    return new MapField(normalizeFieldToken(value) as NormalizeFieldToken<T>);
  }

  anyOf<const T extends readonly [FieldToken, FieldToken, ...FieldToken[]]>(
    members: T,
  ): AnyOfField<InferField<T[number]>, AnyOfMembers<T>> {
    return new AnyOfField(
      members.map((item) => normalizeFieldToken(item)) as unknown as AnyOfMembers<T>,
    ) as AnyOfField<InferField<T[number]>, AnyOfMembers<T>>;
  }
}

/** mongoose 模型字段构造器。 */
export const field = new FieldFactory();

export type { InferFieldTable, MutableFlags };
