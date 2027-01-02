import {
  bigint,
  binary,
  boolean,
  char,
  customType,
  date,
  datetime,
  decimal,
  double,
  float,
  int,
  json,
  longtext,
  mediumint,
  mediumtext,
  real,
  serial,
  singlestoreEnum,
  smallint,
  text,
  time,
  timestamp,
  tinyint,
  tinytext,
  varbinary,
  varchar,
  vector,
  year,
  type ConvertCustomConfig,
  type CustomTypeParams,
  type CustomTypeValues,
  type SingleStoreBigInt53BuilderInitial,
  type SingleStoreBigInt64BuilderInitial,
  type SingleStoreBigIntConfig,
  type SingleStoreBinaryBuilderInitial,
  type SingleStoreBinaryConfig,
  type SingleStoreBooleanBuilderInitial,
  type SingleStoreCharBuilderInitial,
  type SingleStoreCharConfig,
  type SingleStoreCustomColumnBuilder,
  type SingleStoreDateBuilderInitial,
  type SingleStoreDateConfig,
  type SingleStoreDateStringBuilderInitial,
  type SingleStoreDateTimeBuilderInitial,
  type SingleStoreDateTimeStringBuilderInitial,
  type SingleStoreDatetimeConfig,
  type SingleStoreDecimalBigIntBuilderInitial,
  type SingleStoreDecimalBuilderInitial,
  type SingleStoreDecimalConfig,
  type SingleStoreDecimalNumberBuilderInitial,
  type SingleStoreDoubleBuilderInitial,
  type SingleStoreDoubleConfig,
  type SingleStoreEnumColumnBuilderInitial,
  type SingleStoreFloatBuilderInitial,
  type SingleStoreFloatConfig,
  type SingleStoreIntBuilderInitial,
  type SingleStoreIntConfig,
  type SingleStoreJsonBuilderInitial,
  type SingleStoreMediumIntBuilderInitial,
  type SingleStoreRealBuilderInitial,
  type SingleStoreRealConfig,
  type SingleStoreSerialBuilderInitial,
  type SingleStoreSmallIntBuilderInitial,
  type SingleStoreTextBuilderInitial,
  type SingleStoreTextConfig,
  type SingleStoreTimeBuilderInitial,
  type SingleStoreTimestampBuilderInitial,
  type SingleStoreTimestampConfig,
  type SingleStoreTimestampStringBuilderInitial,
  type SingleStoreTinyIntBuilderInitial,
  type SingleStoreVarBinaryBuilderInitial,
  type SingleStoreVarCharBuilderInitial,
  type SingleStoreVarCharConfig,
  type SingleStoreVarbinaryOptions,
  type SingleStoreVectorBuilderInitial,
  type SingleStoreVectorConfig,
  type SingleStoreYearBuilderInitial,
} from 'drizzle-orm/singlestore-core';
import type { Equal, Writable } from 'drizzle-orm/utils';
import './field-builder';
import type {
  FieldBuilder,
  NameOnlyFieldFactory,
  OptionalConfigFieldFactory,
  RequiredConfigFieldFactory,
} from './field-builder';

type SsTextFactory = {
  (): FieldBuilder<SingleStoreTextBuilderInitial<'', [string, ...string[]]>>;
  <U extends string, T extends Readonly<[U, ...U[]]>>(
    config?: SingleStoreTextConfig<T | Writable<T>>,
  ): FieldBuilder<SingleStoreTextBuilderInitial<'', Writable<T>>>;
  <TName extends string, U extends string, T extends Readonly<[U, ...U[]]>>(
    name: TName,
    config?: SingleStoreTextConfig<T | Writable<T>>,
  ): FieldBuilder<SingleStoreTextBuilderInitial<TName, Writable<T>>>;
};

type SsCharFactory = {
  (): FieldBuilder<SingleStoreCharBuilderInitial<'', [string, ...string[]], undefined>>;
  <U extends string, T extends Readonly<[U, ...U[]]>, L extends number | undefined>(
    config?: SingleStoreCharConfig<T | Writable<T>, L>,
  ): FieldBuilder<SingleStoreCharBuilderInitial<'', Writable<T>, L>>;
  <
    TName extends string,
    U extends string,
    T extends Readonly<[U, ...U[]]>,
    L extends number | undefined,
  >(
    name: TName,
    config?: SingleStoreCharConfig<T | Writable<T>, L>,
  ): FieldBuilder<SingleStoreCharBuilderInitial<TName, Writable<T>, L>>;
};

type SsVarcharFactory = {
  <U extends string, T extends Readonly<[U, ...U[]]>, L extends number | undefined>(
    config: SingleStoreVarCharConfig<T | Writable<T>, L> & object,
  ): FieldBuilder<SingleStoreVarCharBuilderInitial<'', Writable<T>, L>>;
  <
    TName extends string,
    U extends string,
    T extends Readonly<[U, ...U[]]>,
    L extends number | undefined,
  >(
    name: TName,
    config: SingleStoreVarCharConfig<T | Writable<T>, L> & object,
  ): FieldBuilder<SingleStoreVarCharBuilderInitial<TName, Writable<T>, L>>;
};

type SsDecimalFactory = {
  (): FieldBuilder<SingleStoreDecimalBuilderInitial<''>>;
  <const TCfg extends SingleStoreDecimalConfig<'string' | 'number' | 'bigint'>>(
    config: TCfg & object,
  ): FieldBuilder<
    TCfg extends { mode: 'number' }
      ? SingleStoreDecimalNumberBuilderInitial<''>
      : TCfg extends { mode: 'bigint' }
        ? SingleStoreDecimalBigIntBuilderInitial<''>
        : SingleStoreDecimalBuilderInitial<''>
  >;
  <
    TName extends string,
    const TCfg extends SingleStoreDecimalConfig<'string' | 'number' | 'bigint'>,
  >(
    name: TName,
    config?: TCfg,
  ): FieldBuilder<
    TCfg extends { mode: 'number' }
      ? SingleStoreDecimalNumberBuilderInitial<TName>
      : TCfg extends { mode: 'bigint' }
        ? SingleStoreDecimalBigIntBuilderInitial<TName>
        : SingleStoreDecimalBuilderInitial<TName>
  >;
};

type SsDateFactory = {
  (): FieldBuilder<SingleStoreDateBuilderInitial<''>>;
  <TMode extends SingleStoreDateConfig['mode'] & {}>(
    config?: SingleStoreDateConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? SingleStoreDateStringBuilderInitial<''>
      : SingleStoreDateBuilderInitial<''>
  >;
  <TName extends string, TMode extends SingleStoreDateConfig['mode'] & {}>(
    name: TName,
    config?: SingleStoreDateConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? SingleStoreDateStringBuilderInitial<TName>
      : SingleStoreDateBuilderInitial<TName>
  >;
};

type SsDatetimeFactory = {
  (): FieldBuilder<SingleStoreDateTimeBuilderInitial<''>>;
  <TMode extends SingleStoreDatetimeConfig['mode'] & {}>(
    config?: SingleStoreDatetimeConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? SingleStoreDateTimeStringBuilderInitial<''>
      : SingleStoreDateTimeBuilderInitial<''>
  >;
  <TName extends string, TMode extends SingleStoreDatetimeConfig['mode'] & {}>(
    name: TName,
    config?: SingleStoreDatetimeConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? SingleStoreDateTimeStringBuilderInitial<TName>
      : SingleStoreDateTimeBuilderInitial<TName>
  >;
};

type SsTimestampFactory = {
  (): FieldBuilder<SingleStoreTimestampBuilderInitial<''>>;
  <TMode extends SingleStoreTimestampConfig['mode'] & {}>(
    config?: SingleStoreTimestampConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? SingleStoreTimestampStringBuilderInitial<''>
      : SingleStoreTimestampBuilderInitial<''>
  >;
  <TName extends string, TMode extends SingleStoreTimestampConfig['mode'] & {}>(
    name: TName,
    config?: SingleStoreTimestampConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? SingleStoreTimestampStringBuilderInitial<TName>
      : SingleStoreTimestampBuilderInitial<TName>
  >;
};

type SsEnumFactory = {
  <U extends string, T extends Readonly<[U, ...U[]]>>(
    values: T | Writable<T>,
  ): FieldBuilder<SingleStoreEnumColumnBuilderInitial<'', Writable<T>>>;
  <TName extends string, U extends string, T extends Readonly<[U, ...U[]]>>(
    name: TName,
    values: T | Writable<T>,
  ): FieldBuilder<SingleStoreEnumColumnBuilderInitial<TName, Writable<T>>>;
};

type SsCustomTypeFactory = <T extends CustomTypeValues = CustomTypeValues>(
  customTypeParams: CustomTypeParams<T>,
) => Equal<T['configRequired'], true> extends true
  ? {
      <TConfig extends Record<string, any> & T['config']>(
        fieldConfig: TConfig,
      ): FieldBuilder<SingleStoreCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TName extends string>(
        dbName: TName,
        fieldConfig: T['config'],
      ): FieldBuilder<SingleStoreCustomColumnBuilder<ConvertCustomConfig<TName, T>>>;
    }
  : {
      (): FieldBuilder<SingleStoreCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TConfig extends Record<string, any> & T['config']>(
        fieldConfig?: TConfig,
      ): FieldBuilder<SingleStoreCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TName extends string>(
        dbName: TName,
        fieldConfig?: T['config'],
      ): FieldBuilder<SingleStoreCustomColumnBuilder<ConvertCustomConfig<TName, T>>>;
    };

/** SingleStore 列类型工厂集合。 */
export type SingleStoreField = {
  /** 64 位整数列。必须传入 `mode`。 */
  bigint: {
    <const TCfg extends SingleStoreBigIntConfig<'number' | 'bigint'>>(
      config: TCfg & object,
    ): FieldBuilder<
      TCfg extends { mode: 'number' }
        ? SingleStoreBigInt53BuilderInitial<''>
        : SingleStoreBigInt64BuilderInitial<''>
    >;
    <
      TName extends string,
      const TCfg extends SingleStoreBigIntConfig<'number' | 'bigint'>,
    >(
      name: TName,
      config: TCfg & object,
    ): FieldBuilder<
      TCfg extends { mode: 'number' }
        ? SingleStoreBigInt53BuilderInitial<TName>
        : SingleStoreBigInt64BuilderInitial<TName>
    >;
  };
  /** 定长二进制列。 */
  binary: OptionalConfigFieldFactory<
    SingleStoreBinaryBuilderInitial<''>,
    SingleStoreBinaryBuilderInitial<string>,
    SingleStoreBinaryConfig
  >;
  /** 布尔列。 */
  boolean: NameOnlyFieldFactory<
    SingleStoreBooleanBuilderInitial<''>,
    SingleStoreBooleanBuilderInitial<string>
  >;
  /** 定长字符串列。可再挂 `.shape()` / `.enum()`。 */
  char: SsCharFactory;
  /** 自定义列类型。 */
  customType: SsCustomTypeFactory;
  /** 日期列。 */
  date: SsDateFactory;
  /** 日期时间列。 */
  datetime: SsDatetimeFactory;
  /** 任意精度数值列。 */
  decimal: SsDecimalFactory;
  /** 双精度浮点列。可再挂 `.enum()`。 */
  double: OptionalConfigFieldFactory<
    SingleStoreDoubleBuilderInitial<''>,
    SingleStoreDoubleBuilderInitial<string>,
    SingleStoreDoubleConfig
  >;
  /** 单精度浮点列。可再挂 `.enum()`。 */
  float: OptionalConfigFieldFactory<
    SingleStoreFloatBuilderInitial<''>,
    SingleStoreFloatBuilderInitial<string>,
    SingleStoreFloatConfig
  >;
  /** 32 位整数列。可再挂 `.enum()`。 */
  int: OptionalConfigFieldFactory<
    SingleStoreIntBuilderInitial<''>,
    SingleStoreIntBuilderInitial<string>,
    SingleStoreIntConfig
  >;
  /** JSON 列。可再挂 `.struct()`。 */
  json: NameOnlyFieldFactory<
    SingleStoreJsonBuilderInitial<''>,
    SingleStoreJsonBuilderInitial<string>
  >;
  /** 长文本列。可再挂 `.shape()` / `.enum()`。 */
  longtext: SsTextFactory;
  /** 24 位整数列。可再挂 `.enum()`。 */
  mediumint: OptionalConfigFieldFactory<
    SingleStoreMediumIntBuilderInitial<''>,
    SingleStoreMediumIntBuilderInitial<string>,
    SingleStoreIntConfig
  >;
  /** 中等长度文本列。可再挂 `.shape()` / `.enum()`。 */
  mediumtext: SsTextFactory;
  /** 单精度浮点列。可再挂 `.enum()`。 */
  real: OptionalConfigFieldFactory<
    SingleStoreRealBuilderInitial<''>,
    SingleStoreRealBuilderInitial<string>,
    SingleStoreRealConfig
  >;
  /** 自增 64 位整数列。 */
  serial: NameOnlyFieldFactory<
    SingleStoreSerialBuilderInitial<''>,
    SingleStoreSerialBuilderInitial<string>
  >;
  /** 枚举列。 */
  singlestoreEnum: SsEnumFactory;
  /** 16 位整数列。可再挂 `.enum()`。 */
  smallint: OptionalConfigFieldFactory<
    SingleStoreSmallIntBuilderInitial<''>,
    SingleStoreSmallIntBuilderInitial<string>,
    SingleStoreIntConfig
  >;
  /** 文本列。可再挂 `.shape()` / `.enum()`。 */
  text: SsTextFactory;
  /** 时间列。 */
  time: NameOnlyFieldFactory<
    SingleStoreTimeBuilderInitial<''>,
    SingleStoreTimeBuilderInitial<string>
  >;
  /** 时间戳列。 */
  timestamp: SsTimestampFactory;
  /** 8 位整数列。可再挂 `.enum()`。 */
  tinyint: OptionalConfigFieldFactory<
    SingleStoreTinyIntBuilderInitial<''>,
    SingleStoreTinyIntBuilderInitial<string>,
    SingleStoreIntConfig
  >;
  /** 短文本列。可再挂 `.shape()` / `.enum()`。 */
  tinytext: SsTextFactory;
  /** 变长二进制列。必须传入 `length`。 */
  varbinary: RequiredConfigFieldFactory<
    SingleStoreVarBinaryBuilderInitial<''>,
    SingleStoreVarBinaryBuilderInitial<string>,
    SingleStoreVarbinaryOptions
  >;
  /** 变长字符串列。必须传入 `length`。可再挂 `.shape()` / `.enum()`。 */
  varchar: SsVarcharFactory;
  /** 向量列。必须传入配置。 */
  vector: RequiredConfigFieldFactory<
    SingleStoreVectorBuilderInitial<''>,
    SingleStoreVectorBuilderInitial<string>,
    SingleStoreVectorConfig
  >;
  /** 年份列。 */
  year: NameOnlyFieldFactory<
    SingleStoreYearBuilderInitial<''>,
    SingleStoreYearBuilderInitial<string>
  >;
};

/** SingleStore SQL 类型集合，链式扩展 shape / enum / struct，并隐藏 `$type`。 */
export const singlestoreField = {
  bigint,
  binary,
  boolean,
  char,
  customType,
  date,
  datetime,
  decimal,
  double,
  float,
  int,
  json,
  longtext,
  mediumint,
  mediumtext,
  real,
  serial,
  singlestoreEnum,
  smallint,
  text,
  time,
  timestamp,
  tinyint,
  tinytext,
  varbinary,
  varchar,
  vector,
  year,
} as unknown as SingleStoreField;
