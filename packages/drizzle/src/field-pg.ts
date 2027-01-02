import {
  bigint,
  bigserial,
  bit,
  boolean,
  char,
  cidr,
  customType,
  date,
  decimal,
  doublePrecision,
  geometry,
  halfvec,
  inet,
  integer,
  interval,
  json,
  jsonb,
  line,
  macaddr,
  macaddr8,
  numeric,
  pgEnum,
  point,
  real,
  serial,
  smallint,
  smallserial,
  sparsevec,
  text,
  time,
  timestamp,
  uuid,
  varchar,
  vector,
  PgColumnBuilder,
  type ConvertCustomConfig,
  type CustomTypeParams,
  type CustomTypeValues,
  type IntervalConfig,
  type PgBigInt53BuilderInitial,
  type PgBigInt64BuilderInitial,
  type PgBigIntConfig,
  type PgBigSerial53BuilderInitial,
  type PgBigSerial64BuilderInitial,
  type PgBigSerialConfig,
  type PgBinaryVectorBuilderInitial,
  type PgBinaryVectorConfig,
  type PgBooleanBuilderInitial,
  type PgCharBuilderInitial,
  type PgCharConfig,
  type PgCidrBuilderInitial,
  type PgCustomColumnBuilder,
  type PgDateBuilderInitial,
  type PgDateConfig,
  type PgDateStringBuilderInitial,
  type PgDoublePrecisionBuilderInitial,
  type PgEnum,
  type PgEnumColumnBuilderInitial,
  type PgEnumObject,
  type PgEnumObjectColumnBuilderInitial,
  type PgGeometryBuilderInitial,
  type PgGeometryConfig,
  type PgGeometryObjectBuilderInitial,
  type PgHalfVectorBuilderInitial,
  type PgHalfVectorConfig,
  type PgInetBuilderInitial,
  type PgIntegerBuilderInitial,
  type PgIntervalBuilderInitial,
  type PgJsonbBuilderInitial,
  type PgJsonBuilderInitial,
  type PgLineABCBuilderInitial,
  type PgLineBuilderInitial,
  type PgLineTypeConfig,
  type PgMacaddr8BuilderInitial,
  type PgMacaddrBuilderInitial,
  type PgNumericBigIntBuilderInitial,
  type PgNumericBuilderInitial,
  type PgNumericConfig,
  type PgNumericNumberBuilderInitial,
  type PgPointConfig,
  type PgPointObjectBuilderInitial,
  type PgPointTupleBuilderInitial,
  type PgRealBuilderInitial,
  type PgSerialBuilderInitial,
  type PgSmallIntBuilderInitial,
  type PgSmallSerialBuilderInitial,
  type PgSparseVectorBuilderInitial,
  type PgSparseVectorConfig,
  type PgTextBuilderInitial,
  type PgTextConfig,
  type PgTimeBuilderInitial,
  type PgTimestampBuilderInitial,
  type PgTimestampConfig,
  type PgTimestampStringBuilderInitial,
  type PgUUIDBuilderInitial,
  type PgVarcharBuilderInitial,
  type PgVarcharConfig,
  type PgVectorBuilderInitial,
  type PgVectorConfig,
  type TimeConfig,
} from 'drizzle-orm/pg-core';
import type { Equal, NonArray, Writable } from 'drizzle-orm/utils';
import {
  copyMarkToArrayBuilder,
  type FieldBuilder,
  type NameOnlyFieldFactory,
  type OptionalConfigFieldFactory,
  type RequiredConfigFieldFactory,
} from './field-builder';

type PgTextFactory = {
  (): FieldBuilder<PgTextBuilderInitial<'', [string, ...string[]]>>;
  <U extends string, T extends Readonly<[U, ...U[]]>>(
    config?: PgTextConfig<T | Writable<T>>,
  ): FieldBuilder<PgTextBuilderInitial<'', Writable<T>>>;
  <TName extends string, U extends string, T extends Readonly<[U, ...U[]]>>(
    name: TName,
    config?: PgTextConfig<T | Writable<T>>,
  ): FieldBuilder<PgTextBuilderInitial<TName, Writable<T>>>;
};

type PgVarcharFactory = {
  (): FieldBuilder<PgVarcharBuilderInitial<'', [string, ...string[]], undefined>>;
  <U extends string, T extends Readonly<[U, ...U[]]>, L extends number | undefined>(
    config?: PgVarcharConfig<T | Writable<T>, L>,
  ): FieldBuilder<PgVarcharBuilderInitial<'', Writable<T>, L>>;
  <
    TName extends string,
    U extends string,
    T extends Readonly<[U, ...U[]]>,
    L extends number | undefined,
  >(
    name: TName,
    config?: PgVarcharConfig<T | Writable<T>, L>,
  ): FieldBuilder<PgVarcharBuilderInitial<TName, Writable<T>, L>>;
};

type PgCharFactory = {
  (): FieldBuilder<PgCharBuilderInitial<'', [string, ...string[]], undefined>>;
  <U extends string, T extends Readonly<[U, ...U[]]>, L extends number | undefined>(
    config?: PgCharConfig<T | Writable<T>, L>,
  ): FieldBuilder<PgCharBuilderInitial<'', Writable<T>, L>>;
  <
    TName extends string,
    U extends string,
    T extends Readonly<[U, ...U[]]>,
    L extends number | undefined,
  >(
    name: TName,
    config?: PgCharConfig<T | Writable<T>, L>,
  ): FieldBuilder<PgCharBuilderInitial<TName, Writable<T>, L>>;
};

type PgNumericFactory = {
  <const TCfg extends PgNumericConfig<'string' | 'number' | 'bigint'>>(
    config?: TCfg,
  ): FieldBuilder<
    TCfg extends { mode: 'number' }
      ? PgNumericNumberBuilderInitial<''>
      : TCfg extends { mode: 'bigint' }
        ? PgNumericBigIntBuilderInitial<''>
        : PgNumericBuilderInitial<''>
  >;
  <
    TName extends string,
    const TCfg extends PgNumericConfig<'string' | 'number' | 'bigint'>,
  >(
    name: TName,
    config?: TCfg,
  ): FieldBuilder<
    TCfg extends { mode: 'number' }
      ? PgNumericNumberBuilderInitial<TName>
      : TCfg extends { mode: 'bigint' }
        ? PgNumericBigIntBuilderInitial<TName>
        : PgNumericBuilderInitial<TName>
  >;
};

type PgTimestampFactory = {
  (): FieldBuilder<PgTimestampBuilderInitial<''>>;
  <const TCfg extends PgTimestampConfig>(
    config?: TCfg,
  ): FieldBuilder<
    TCfg extends { mode: 'string' }
      ? PgTimestampStringBuilderInitial<''>
      : PgTimestampBuilderInitial<''>
  >;
  <TName extends string, const TCfg extends PgTimestampConfig>(
    name: TName,
    config?: TCfg,
  ): FieldBuilder<
    TCfg extends { mode: 'string' }
      ? PgTimestampStringBuilderInitial<TName>
      : PgTimestampBuilderInitial<TName>
  >;
};

type PgDateFactory = {
  (): FieldBuilder<PgDateStringBuilderInitial<''>>;
  <TMode extends PgDateConfig['mode'] & {}>(
    config?: PgDateConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'date'> extends true
      ? PgDateBuilderInitial<''>
      : PgDateStringBuilderInitial<''>
  >;
  <TName extends string, TMode extends PgDateConfig['mode'] & {}>(
    name: TName,
    config?: PgDateConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'date'> extends true
      ? PgDateBuilderInitial<TName>
      : PgDateStringBuilderInitial<TName>
  >;
};

type PgPointFactory = {
  (): FieldBuilder<PgPointTupleBuilderInitial<''>>;
  <TMode extends PgPointConfig['mode'] & {}>(
    config?: PgPointConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'xy'> extends true
      ? PgPointObjectBuilderInitial<''>
      : PgPointTupleBuilderInitial<''>
  >;
  <TName extends string, TMode extends PgPointConfig['mode'] & {}>(
    name: TName,
    config?: PgPointConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'xy'> extends true
      ? PgPointObjectBuilderInitial<TName>
      : PgPointTupleBuilderInitial<TName>
  >;
};

type PgLineFactory = {
  (): FieldBuilder<PgLineBuilderInitial<''>>;
  <TMode extends PgLineTypeConfig['mode'] & {}>(
    config?: PgLineTypeConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'abc'> extends true
      ? PgLineABCBuilderInitial<''>
      : PgLineBuilderInitial<''>
  >;
  <TName extends string, TMode extends PgLineTypeConfig['mode'] & {}>(
    name: TName,
    config?: PgLineTypeConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'abc'> extends true
      ? PgLineABCBuilderInitial<TName>
      : PgLineBuilderInitial<TName>
  >;
};

type PgGeometryFactory = {
  (): FieldBuilder<PgGeometryBuilderInitial<''>>;
  <TMode extends PgGeometryConfig['mode'] & {}>(
    config?: PgGeometryConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'xy'> extends true
      ? PgGeometryObjectBuilderInitial<''>
      : PgGeometryBuilderInitial<''>
  >;
  <TName extends string, TMode extends PgGeometryConfig['mode'] & {}>(
    name: TName,
    config?: PgGeometryConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'xy'> extends true
      ? PgGeometryObjectBuilderInitial<TName>
      : PgGeometryBuilderInitial<TName>
  >;
};

type PgCustomTypeFactory = <T extends CustomTypeValues = CustomTypeValues>(
  customTypeParams: CustomTypeParams<T>,
) => Equal<T['configRequired'], true> extends true
  ? {
      <TConfig extends Record<string, any> & T['config']>(
        fieldConfig: TConfig,
      ): FieldBuilder<PgCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TName extends string>(
        dbName: TName,
        fieldConfig: T['config'],
      ): FieldBuilder<PgCustomColumnBuilder<ConvertCustomConfig<TName, T>>>;
    }
  : {
      (): FieldBuilder<PgCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TConfig extends Record<string, any> & T['config']>(
        fieldConfig?: TConfig,
      ): FieldBuilder<PgCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TName extends string>(
        dbName: TName,
        fieldConfig?: T['config'],
      ): FieldBuilder<PgCustomColumnBuilder<ConvertCustomConfig<TName, T>>>;
    };

type FieldPgEnum<TValues extends [string, ...string[]]> = {
  (): FieldBuilder<PgEnumColumnBuilderInitial<'', TValues>>;
  <TName extends string>(
    name: TName,
  ): FieldBuilder<PgEnumColumnBuilderInitial<TName, TValues>>;
  <TName extends string>(
    name?: TName,
  ): FieldBuilder<PgEnumColumnBuilderInitial<TName, TValues>>;
  readonly enumName: string;
  readonly enumValues: TValues;
  readonly schema: string | undefined;
};

type FieldPgEnumObject<TValues extends object> = {
  (): FieldBuilder<PgEnumObjectColumnBuilderInitial<'', TValues>>;
  <TName extends string>(
    name: TName,
  ): FieldBuilder<PgEnumObjectColumnBuilderInitial<TName, TValues>>;
  <TName extends string>(
    name?: TName,
  ): FieldBuilder<PgEnumObjectColumnBuilderInitial<TName, TValues>>;
  readonly enumName: string;
  readonly enumValues: string[];
  readonly schema: string | undefined;
};

type PgEnumFactory = {
  <U extends string, T extends Readonly<[U, ...U[]]>>(
    enumName: string,
    values: T | Writable<T>,
  ): FieldPgEnum<Writable<T>>;
  <E extends Record<string, string>>(
    enumName: string,
    enumObj: NonArray<E>,
  ): FieldPgEnumObject<E>;
};

/** PostgreSQL 列类型工厂集合。 */
export type PgField = {
  /** 64 位整数列。必须传入 `mode`。 */
  bigint: {
    <TMode extends PgBigIntConfig['mode']>(
      config: PgBigIntConfig<TMode> & object,
    ): FieldBuilder<
      TMode extends 'number' ? PgBigInt53BuilderInitial<''> : PgBigInt64BuilderInitial<''>
    >;
    <TName extends string, TMode extends PgBigIntConfig['mode']>(
      name: TName,
      config: PgBigIntConfig<TMode> & object,
    ): FieldBuilder<
      TMode extends 'number'
        ? PgBigInt53BuilderInitial<TName>
        : PgBigInt64BuilderInitial<TName>
    >;
  };
  /** 自增 64 位整数列。必须传入 `mode`。 */
  bigserial: {
    <TMode extends PgBigSerialConfig['mode']>(
      config: PgBigSerialConfig<TMode> & object,
    ): FieldBuilder<
      TMode extends 'number'
        ? PgBigSerial53BuilderInitial<''>
        : PgBigSerial64BuilderInitial<''>
    >;
    <TName extends string, TMode extends PgBigSerialConfig['mode']>(
      name: TName,
      config: PgBigSerialConfig<TMode> & object,
    ): FieldBuilder<
      TMode extends 'number'
        ? PgBigSerial53BuilderInitial<TName>
        : PgBigSerial64BuilderInitial<TName>
    >;
  };
  /** 定长位向量列。必须传入 `dimensions`。 */
  bit: RequiredConfigFieldFactory<
    PgBinaryVectorBuilderInitial<'', number>,
    PgBinaryVectorBuilderInitial<string, number>,
    PgBinaryVectorConfig<number>
  > & {
    <D extends number>(
      config: PgBinaryVectorConfig<D> & object,
    ): FieldBuilder<PgBinaryVectorBuilderInitial<'', D>>;
    <TName extends string, D extends number>(
      name: TName,
      config: PgBinaryVectorConfig<D> & object,
    ): FieldBuilder<PgBinaryVectorBuilderInitial<TName, D>>;
  };
  /** 布尔列。 */
  boolean: NameOnlyFieldFactory<
    PgBooleanBuilderInitial<''>,
    PgBooleanBuilderInitial<string>
  >;
  /** 定长字符串列。可再挂 `.shape()` / `.enum()`。 */
  char: PgCharFactory;
  /** 网段列。 */
  cidr: NameOnlyFieldFactory<PgCidrBuilderInitial<''>, PgCidrBuilderInitial<string>>;
  /** 自定义列类型。 */
  customType: PgCustomTypeFactory;
  /** 日期列。 */
  date: PgDateFactory;
  /** 任意精度数值列，等同 `numeric`。 */
  decimal: PgNumericFactory;
  /** 双精度浮点列。 */
  doublePrecision: NameOnlyFieldFactory<
    PgDoublePrecisionBuilderInitial<''>,
    PgDoublePrecisionBuilderInitial<string>
  >;
  /** 几何点列。 */
  geometry: PgGeometryFactory;
  /** 半精度向量列。必须传入 `dimensions`。 */
  halfvec: {
    <D extends number>(
      config: PgHalfVectorConfig<D> & object,
    ): FieldBuilder<PgHalfVectorBuilderInitial<'', D>>;
    <TName extends string, D extends number>(
      name: TName,
      config: PgHalfVectorConfig & object,
    ): FieldBuilder<PgHalfVectorBuilderInitial<TName, D>>;
  };
  /** IP 地址列。 */
  inet: NameOnlyFieldFactory<PgInetBuilderInitial<''>, PgInetBuilderInitial<string>>;
  /** 32 位整数列。可再挂 `.enum()`。 */
  integer: NameOnlyFieldFactory<
    PgIntegerBuilderInitial<''>,
    PgIntegerBuilderInitial<string>
  >;
  /** 时间间隔列。 */
  interval: OptionalConfigFieldFactory<
    PgIntervalBuilderInitial<''>,
    PgIntervalBuilderInitial<string>,
    IntervalConfig
  >;
  /** JSON 列。可再挂 `.struct()`。 */
  json: NameOnlyFieldFactory<PgJsonBuilderInitial<''>, PgJsonBuilderInitial<string>>;
  /** 二进制 JSON 列。可再挂 `.struct()`。 */
  jsonb: NameOnlyFieldFactory<PgJsonbBuilderInitial<''>, PgJsonbBuilderInitial<string>>;
  /** 直线列。 */
  line: PgLineFactory;
  /** MAC 地址列。 */
  macaddr: NameOnlyFieldFactory<
    PgMacaddrBuilderInitial<''>,
    PgMacaddrBuilderInitial<string>
  >;
  /** 8 字节 MAC 地址列。 */
  macaddr8: NameOnlyFieldFactory<
    PgMacaddr8BuilderInitial<''>,
    PgMacaddr8BuilderInitial<string>
  >;
  /** 任意精度数值列。 */
  numeric: PgNumericFactory;
  /** 声明枚举类型，返回列工厂。 */
  pgEnum: PgEnumFactory;
  /** 点列。 */
  point: PgPointFactory;
  /** 单精度浮点列。可再挂 `.enum()`。 */
  real: NameOnlyFieldFactory<PgRealBuilderInitial<''>, PgRealBuilderInitial<string>>;
  /** 自增 32 位整数列。 */
  serial: NameOnlyFieldFactory<
    PgSerialBuilderInitial<''>,
    PgSerialBuilderInitial<string>
  >;
  /** 16 位整数列。可再挂 `.enum()`。 */
  smallint: NameOnlyFieldFactory<
    PgSmallIntBuilderInitial<''>,
    PgSmallIntBuilderInitial<string>
  >;
  /** 自增 16 位整数列。 */
  smallserial: NameOnlyFieldFactory<
    PgSmallSerialBuilderInitial<''>,
    PgSmallSerialBuilderInitial<string>
  >;
  /** 稀疏向量列。必须传入 `dimensions`。 */
  sparsevec: RequiredConfigFieldFactory<
    PgSparseVectorBuilderInitial<''>,
    PgSparseVectorBuilderInitial<string>,
    PgSparseVectorConfig
  >;
  /** 不定长文本列。可再挂 `.shape()` / `.enum()`。 */
  text: PgTextFactory;
  /** 时间列。 */
  time: OptionalConfigFieldFactory<
    PgTimeBuilderInitial<''>,
    PgTimeBuilderInitial<string>,
    TimeConfig
  >;
  /** 时间戳列。 */
  timestamp: PgTimestampFactory;
  /** UUID 列。 */
  uuid: NameOnlyFieldFactory<PgUUIDBuilderInitial<''>, PgUUIDBuilderInitial<string>>;
  /** 变长字符串列。可再挂 `.shape()` / `.enum()`。 */
  varchar: PgVarcharFactory;
  /** 向量列。必须传入 `dimensions`。 */
  vector: {
    <D extends number>(
      config: PgVectorConfig<D> & object,
    ): FieldBuilder<PgVectorBuilderInitial<'', D>>;
    <TName extends string, D extends number>(
      name: TName,
      config: PgVectorConfig<D> & object,
    ): FieldBuilder<PgVectorBuilderInitial<TName, D>>;
  };
};

const pgColumnBuilderProto = PgColumnBuilder.prototype as {
  array: (size?: number) => object;
};
const basePgArray = pgColumnBuilderProto.array;
pgColumnBuilderProto.array = function (this: object, size?: number) {
  const next = basePgArray.call(this, size);
  copyMarkToArrayBuilder(this, next);
  return next;
};

/** PostgreSQL SQL 类型集合，链式扩展 shape / enum / struct，并隐藏 `$type`。 */
export const pgField = {
  bigint,
  bigserial,
  bit,
  boolean,
  char,
  cidr,
  customType,
  date,
  decimal,
  doublePrecision,
  geometry,
  halfvec,
  inet,
  integer,
  interval,
  json,
  jsonb,
  line,
  macaddr,
  macaddr8,
  numeric,
  pgEnum,
  point,
  real,
  serial,
  smallint,
  smallserial,
  sparsevec,
  text,
  time,
  timestamp,
  uuid,
  varchar,
  vector,
} as unknown as PgField;

export type { PgEnum, PgEnumObject };
