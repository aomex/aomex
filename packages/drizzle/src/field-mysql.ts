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
  mysqlEnum,
  real,
  serial,
  smallint,
  text,
  time,
  timestamp,
  tinyint,
  tinytext,
  varbinary,
  varchar,
  year,
  type ConvertCustomConfig,
  type CustomTypeParams,
  type CustomTypeValues,
  type MySqlBigInt53BuilderInitial,
  type MySqlBigInt64BuilderInitial,
  type MySqlBigIntConfig,
  type MySqlBinaryBuilderInitial,
  type MySqlBinaryConfig,
  type MySqlBooleanBuilderInitial,
  type MySqlCharBuilderInitial,
  type MySqlCharConfig,
  type MySqlCustomColumnBuilder,
  type MySqlDateBuilderInitial,
  type MySqlDateConfig,
  type MySqlDateStringBuilderInitial,
  type MySqlDateTimeBuilderInitial,
  type MySqlDateTimeStringBuilderInitial,
  type MySqlDatetimeConfig,
  type MySqlDecimalBigIntBuilderInitial,
  type MySqlDecimalBuilderInitial,
  type MySqlDecimalConfig,
  type MySqlDecimalNumberBuilderInitial,
  type MySqlDoubleBuilderInitial,
  type MySqlDoubleConfig,
  type MySqlEnumColumnBuilderInitial,
  type MySqlEnumObjectColumnBuilderInitial,
  type MySqlFloatBuilderInitial,
  type MySqlFloatConfig,
  type MySqlIntBuilderInitial,
  type MySqlIntConfig,
  type MySqlJsonBuilderInitial,
  type MySqlMediumIntBuilderInitial,
  type MySqlRealBuilderInitial,
  type MySqlRealConfig,
  type MySqlSerialBuilderInitial,
  type MySqlSmallIntBuilderInitial,
  type MySqlTextBuilderInitial,
  type MySqlTextConfig,
  type MySqlTimeBuilderInitial,
  type MySqlTimestampBuilderInitial,
  type MySqlTimestampConfig,
  type MySqlTimestampStringBuilderInitial,
  type MySqlTinyIntBuilderInitial,
  type MySqlVarBinaryBuilderInitial,
  type MySqlVarCharBuilderInitial,
  type MySqlVarCharConfig,
  type MySqlVarbinaryOptions,
  type MySqlYearBuilderInitial,
  type TimeConfig,
} from 'drizzle-orm/mysql-core';
import type { Equal, NonArray, Writable } from 'drizzle-orm/utils';
import './field-builder';
import type {
  FieldBuilder,
  NameOnlyFieldFactory,
  OptionalConfigFieldFactory,
  RequiredConfigFieldFactory,
} from './field-builder';

type MysqlTextFactory = {
  (): FieldBuilder<MySqlTextBuilderInitial<'', [string, ...string[]]>>;
  <U extends string, T extends Readonly<[U, ...U[]]>>(
    config?: MySqlTextConfig<T | Writable<T>>,
  ): FieldBuilder<MySqlTextBuilderInitial<'', Writable<T>>>;
  <TName extends string, U extends string, T extends Readonly<[U, ...U[]]>>(
    name: TName,
    config?: MySqlTextConfig<T | Writable<T>>,
  ): FieldBuilder<MySqlTextBuilderInitial<TName, Writable<T>>>;
};

type MysqlCharFactory = {
  (): FieldBuilder<MySqlCharBuilderInitial<'', [string, ...string[]], undefined>>;
  <U extends string, T extends Readonly<[U, ...U[]]>, L extends number | undefined>(
    config?: MySqlCharConfig<T | Writable<T>, L>,
  ): FieldBuilder<MySqlCharBuilderInitial<'', Writable<T>, L>>;
  <
    TName extends string,
    U extends string,
    T extends Readonly<[U, ...U[]]>,
    L extends number | undefined,
  >(
    name: TName,
    config?: MySqlCharConfig<T | Writable<T>, L>,
  ): FieldBuilder<MySqlCharBuilderInitial<TName, Writable<T>, L>>;
};

type MysqlVarcharFactory = {
  <U extends string, T extends Readonly<[U, ...U[]]>, L extends number | undefined>(
    config: MySqlVarCharConfig<T | Writable<T>, L> & object,
  ): FieldBuilder<MySqlVarCharBuilderInitial<'', Writable<T>, L>>;
  <
    TName extends string,
    U extends string,
    T extends Readonly<[U, ...U[]]>,
    L extends number | undefined,
  >(
    name: TName,
    config: MySqlVarCharConfig<T | Writable<T>, L> & object,
  ): FieldBuilder<MySqlVarCharBuilderInitial<TName, Writable<T>, L>>;
};

type MysqlDecimalFactory = {
  (): FieldBuilder<MySqlDecimalBuilderInitial<''>>;
  <const TCfg extends MySqlDecimalConfig<'string' | 'number' | 'bigint'>>(
    config: TCfg & object,
  ): FieldBuilder<
    TCfg extends { mode: 'number' }
      ? MySqlDecimalNumberBuilderInitial<''>
      : TCfg extends { mode: 'bigint' }
        ? MySqlDecimalBigIntBuilderInitial<''>
        : MySqlDecimalBuilderInitial<''>
  >;
  <
    TName extends string,
    const TCfg extends MySqlDecimalConfig<'string' | 'number' | 'bigint'>,
  >(
    name: TName,
    config?: TCfg,
  ): FieldBuilder<
    TCfg extends { mode: 'number' }
      ? MySqlDecimalNumberBuilderInitial<TName>
      : TCfg extends { mode: 'bigint' }
        ? MySqlDecimalBigIntBuilderInitial<TName>
        : MySqlDecimalBuilderInitial<TName>
  >;
};

type MysqlDateFactory = {
  (): FieldBuilder<MySqlDateBuilderInitial<''>>;
  <TMode extends MySqlDateConfig['mode'] & {}>(
    config?: MySqlDateConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? MySqlDateStringBuilderInitial<''>
      : MySqlDateBuilderInitial<''>
  >;
  <TName extends string, TMode extends MySqlDateConfig['mode'] & {}>(
    name: TName,
    config?: MySqlDateConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? MySqlDateStringBuilderInitial<TName>
      : MySqlDateBuilderInitial<TName>
  >;
};

type MysqlDatetimeFactory = {
  (): FieldBuilder<MySqlDateTimeBuilderInitial<''>>;
  <TMode extends MySqlDatetimeConfig['mode'] & {}>(
    config?: MySqlDatetimeConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? MySqlDateTimeStringBuilderInitial<''>
      : MySqlDateTimeBuilderInitial<''>
  >;
  <TName extends string, TMode extends MySqlDatetimeConfig['mode'] & {}>(
    name: TName,
    config?: MySqlDatetimeConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? MySqlDateTimeStringBuilderInitial<TName>
      : MySqlDateTimeBuilderInitial<TName>
  >;
};

type MysqlTimestampFactory = {
  (): FieldBuilder<MySqlTimestampBuilderInitial<''>>;
  <TMode extends MySqlTimestampConfig['mode'] & {}>(
    config?: MySqlTimestampConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? MySqlTimestampStringBuilderInitial<''>
      : MySqlTimestampBuilderInitial<''>
  >;
  <TName extends string, TMode extends MySqlTimestampConfig['mode'] & {}>(
    name: TName,
    config?: MySqlTimestampConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'string'> extends true
      ? MySqlTimestampStringBuilderInitial<TName>
      : MySqlTimestampBuilderInitial<TName>
  >;
};

type MysqlEnumFactory = {
  <U extends string, T extends Readonly<[U, ...U[]]>>(
    values: T | Writable<T>,
  ): FieldBuilder<MySqlEnumColumnBuilderInitial<'', Writable<T>>>;
  <TName extends string, U extends string, T extends Readonly<[U, ...U[]]>>(
    name: TName,
    values: T | Writable<T>,
  ): FieldBuilder<MySqlEnumColumnBuilderInitial<TName, Writable<T>>>;
  <E extends Record<string, string>>(
    enumObj: NonArray<E>,
  ): FieldBuilder<MySqlEnumObjectColumnBuilderInitial<'', E>>;
  <TName extends string, E extends Record<string, string>>(
    name: TName,
    values: NonArray<E>,
  ): FieldBuilder<MySqlEnumObjectColumnBuilderInitial<TName, E>>;
};

type MysqlCustomTypeFactory = <T extends CustomTypeValues = CustomTypeValues>(
  customTypeParams: CustomTypeParams<T>,
) => Equal<T['configRequired'], true> extends true
  ? {
      <TConfig extends Record<string, any> & T['config']>(
        fieldConfig: TConfig,
      ): FieldBuilder<MySqlCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TName extends string>(
        dbName: TName,
        fieldConfig: T['config'],
      ): FieldBuilder<MySqlCustomColumnBuilder<ConvertCustomConfig<TName, T>>>;
    }
  : {
      (): FieldBuilder<MySqlCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TConfig extends Record<string, any> & T['config']>(
        fieldConfig?: TConfig,
      ): FieldBuilder<MySqlCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TName extends string>(
        dbName: TName,
        fieldConfig?: T['config'],
      ): FieldBuilder<MySqlCustomColumnBuilder<ConvertCustomConfig<TName, T>>>;
    };

/** MySQL 列类型工厂集合。 */
export type MysqlField = {
  /** 64 位整数列。必须传入 `mode`。 */
  bigint: {
    <const TCfg extends MySqlBigIntConfig<'number' | 'bigint'>>(
      config: TCfg & object,
    ): FieldBuilder<
      TCfg extends { mode: 'number' }
        ? MySqlBigInt53BuilderInitial<''>
        : MySqlBigInt64BuilderInitial<''>
    >;
    <TName extends string, const TCfg extends MySqlBigIntConfig<'number' | 'bigint'>>(
      name: TName,
      config: TCfg & object,
    ): FieldBuilder<
      TCfg extends { mode: 'number' }
        ? MySqlBigInt53BuilderInitial<TName>
        : MySqlBigInt64BuilderInitial<TName>
    >;
  };
  /** 定长二进制列。 */
  binary: OptionalConfigFieldFactory<
    MySqlBinaryBuilderInitial<''>,
    MySqlBinaryBuilderInitial<string>,
    MySqlBinaryConfig
  >;
  /** 布尔列。 */
  boolean: NameOnlyFieldFactory<
    MySqlBooleanBuilderInitial<''>,
    MySqlBooleanBuilderInitial<string>
  >;
  /** 定长字符串列。可再挂 `.shape()` / `.enum()`。 */
  char: MysqlCharFactory;
  /** 自定义列类型。 */
  customType: MysqlCustomTypeFactory;
  /** 日期列。 */
  date: MysqlDateFactory;
  /** 日期时间列。 */
  datetime: MysqlDatetimeFactory;
  /** 任意精度数值列。 */
  decimal: MysqlDecimalFactory;
  /** 双精度浮点列。可再挂 `.enum()`。 */
  double: OptionalConfigFieldFactory<
    MySqlDoubleBuilderInitial<''>,
    MySqlDoubleBuilderInitial<string>,
    MySqlDoubleConfig
  >;
  /** 单精度浮点列。可再挂 `.enum()`。 */
  float: OptionalConfigFieldFactory<
    MySqlFloatBuilderInitial<''>,
    MySqlFloatBuilderInitial<string>,
    MySqlFloatConfig
  >;
  /** 32 位整数列。可再挂 `.enum()`。 */
  int: OptionalConfigFieldFactory<
    MySqlIntBuilderInitial<''>,
    MySqlIntBuilderInitial<string>,
    MySqlIntConfig
  >;
  /** JSON 列。可再挂 `.struct()`。 */
  json: NameOnlyFieldFactory<
    MySqlJsonBuilderInitial<''>,
    MySqlJsonBuilderInitial<string>
  >;
  /** 长文本列。可再挂 `.shape()` / `.enum()`。 */
  longtext: MysqlTextFactory;
  /** 24 位整数列。可再挂 `.enum()`。 */
  mediumint: OptionalConfigFieldFactory<
    MySqlMediumIntBuilderInitial<''>,
    MySqlMediumIntBuilderInitial<string>,
    MySqlIntConfig
  >;
  /** 中等长度文本列。可再挂 `.shape()` / `.enum()`。 */
  mediumtext: MysqlTextFactory;
  /** 枚举列。 */
  mysqlEnum: MysqlEnumFactory;
  /** 单精度浮点列。可再挂 `.enum()`。 */
  real: OptionalConfigFieldFactory<
    MySqlRealBuilderInitial<''>,
    MySqlRealBuilderInitial<string>,
    MySqlRealConfig
  >;
  /** 自增 64 位整数列。 */
  serial: NameOnlyFieldFactory<
    MySqlSerialBuilderInitial<''>,
    MySqlSerialBuilderInitial<string>
  >;
  /** 16 位整数列。可再挂 `.enum()`。 */
  smallint: OptionalConfigFieldFactory<
    MySqlSmallIntBuilderInitial<''>,
    MySqlSmallIntBuilderInitial<string>,
    MySqlIntConfig
  >;
  /** 文本列。可再挂 `.shape()` / `.enum()`。 */
  text: MysqlTextFactory;
  /** 时间列。 */
  time: OptionalConfigFieldFactory<
    MySqlTimeBuilderInitial<''>,
    MySqlTimeBuilderInitial<string>,
    TimeConfig
  >;
  /** 时间戳列。 */
  timestamp: MysqlTimestampFactory;
  /** 8 位整数列。可再挂 `.enum()`。 */
  tinyint: OptionalConfigFieldFactory<
    MySqlTinyIntBuilderInitial<''>,
    MySqlTinyIntBuilderInitial<string>,
    MySqlIntConfig
  >;
  /** 短文本列。可再挂 `.shape()` / `.enum()`。 */
  tinytext: MysqlTextFactory;
  /** 变长二进制列。必须传入 `length`。 */
  varbinary: RequiredConfigFieldFactory<
    MySqlVarBinaryBuilderInitial<''>,
    MySqlVarBinaryBuilderInitial<string>,
    MySqlVarbinaryOptions
  >;
  /** 变长字符串列。必须传入 `length`。可再挂 `.shape()` / `.enum()`。 */
  varchar: MysqlVarcharFactory;
  /** 年份列。 */
  year: NameOnlyFieldFactory<
    MySqlYearBuilderInitial<''>,
    MySqlYearBuilderInitial<string>
  >;
};

/** MySQL SQL 类型集合，链式扩展 shape / enum / struct，并隐藏 `$type`。 */
export const mysqlField = {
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
  mysqlEnum,
  real,
  serial,
  smallint,
  text,
  time,
  timestamp,
  tinyint,
  tinytext,
  varbinary,
  varchar,
  year,
} as unknown as MysqlField;
