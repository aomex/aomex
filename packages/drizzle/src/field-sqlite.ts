import {
  blob,
  customType,
  int,
  integer,
  numeric,
  real,
  text,
  type BlobConfig,
  type ConvertCustomConfig,
  type CustomTypeParams,
  type CustomTypeValues,
  type IntegerConfig,
  type SQLiteBigIntBuilderInitial,
  type SQLiteBlobBufferBuilderInitial,
  type SQLiteBlobJsonBuilderInitial,
  type SQLiteBooleanBuilderInitial,
  type SQLiteCustomColumnBuilder,
  type SQLiteIntegerBuilderInitial,
  type SQLiteNumericBigIntBuilderInitial,
  type SQLiteNumericBuilderInitial,
  type SQLiteNumericConfig,
  type SQLiteNumericNumberBuilderInitial,
  type SQLiteRealBuilderInitial,
  type SQLiteTextBuilderInitial,
  type SQLiteTextConfig,
  type SQLiteTextJsonBuilderInitial,
  type SQLiteTimestampBuilderInitial,
} from 'drizzle-orm/sqlite-core';
import type { Equal, Writable } from 'drizzle-orm/utils';
import './field-builder';
import type { FieldBuilder, NameOnlyFieldFactory } from './field-builder';

type SqliteBlobFactory = {
  /** 未写 `mode` 时运行时是 buffer。 */
  (): FieldBuilder<SQLiteBlobBufferBuilderInitial<''>>;
  <TMode extends BlobConfig['mode'] = 'buffer'>(
    config?: BlobConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'bigint'> extends true
      ? SQLiteBigIntBuilderInitial<''>
      : Equal<TMode, 'json'> extends true
        ? SQLiteBlobJsonBuilderInitial<''>
        : SQLiteBlobBufferBuilderInitial<''>
  >;
  <TName extends string, TMode extends BlobConfig['mode'] = 'buffer'>(
    name: TName,
    config?: BlobConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'bigint'> extends true
      ? SQLiteBigIntBuilderInitial<TName>
      : Equal<TMode, 'json'> extends true
        ? SQLiteBlobJsonBuilderInitial<TName>
        : SQLiteBlobBufferBuilderInitial<TName>
  >;
};

type SqliteIntegerFactory = {
  (): FieldBuilder<SQLiteIntegerBuilderInitial<''>>;
  <TMode extends IntegerConfig['mode']>(
    config?: IntegerConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'timestamp'> extends true
      ? SQLiteTimestampBuilderInitial<''>
      : Equal<TMode, 'timestamp_ms'> extends true
        ? SQLiteTimestampBuilderInitial<''>
        : Equal<TMode, 'boolean'> extends true
          ? SQLiteBooleanBuilderInitial<''>
          : SQLiteIntegerBuilderInitial<''>
  >;
  <TName extends string, TMode extends IntegerConfig['mode']>(
    name: TName,
    config?: IntegerConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'timestamp'> extends true
      ? SQLiteTimestampBuilderInitial<TName>
      : Equal<TMode, 'timestamp_ms'> extends true
        ? SQLiteTimestampBuilderInitial<TName>
        : Equal<TMode, 'boolean'> extends true
          ? SQLiteBooleanBuilderInitial<TName>
          : SQLiteIntegerBuilderInitial<TName>
  >;
};

type SqliteNumericFactory = {
  <TMode extends SQLiteNumericConfig['mode']>(
    config?: SQLiteNumericConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'number'> extends true
      ? SQLiteNumericNumberBuilderInitial<''>
      : Equal<TMode, 'bigint'> extends true
        ? SQLiteNumericBigIntBuilderInitial<''>
        : SQLiteNumericBuilderInitial<''>
  >;
  <TName extends string, TMode extends SQLiteNumericConfig['mode']>(
    name: TName,
    config?: SQLiteNumericConfig<TMode>,
  ): FieldBuilder<
    Equal<TMode, 'number'> extends true
      ? SQLiteNumericNumberBuilderInitial<TName>
      : Equal<TMode, 'bigint'> extends true
        ? SQLiteNumericBigIntBuilderInitial<TName>
        : SQLiteNumericBuilderInitial<TName>
  >;
};

type SqliteTextFactory = {
  (): FieldBuilder<SQLiteTextBuilderInitial<'', [string, ...string[]], undefined>>;
  <
    U extends string,
    T extends Readonly<[U, ...U[]]>,
    L extends number | undefined,
    TMode extends 'text' | 'json' = 'text' | 'json',
  >(
    config?: SQLiteTextConfig<TMode, T | Writable<T>, L>,
  ): FieldBuilder<
    Equal<TMode, 'json'> extends true
      ? SQLiteTextJsonBuilderInitial<''>
      : SQLiteTextBuilderInitial<'', Writable<T>, L>
  >;
  <
    TName extends string,
    U extends string,
    T extends Readonly<[U, ...U[]]>,
    L extends number | undefined,
    TMode extends 'text' | 'json' = 'text' | 'json',
  >(
    name: TName,
    config?: SQLiteTextConfig<TMode, T | Writable<T>, L>,
  ): FieldBuilder<
    Equal<TMode, 'json'> extends true
      ? SQLiteTextJsonBuilderInitial<TName>
      : SQLiteTextBuilderInitial<TName, Writable<T>, L>
  >;
};

type SqliteCustomTypeFactory = <T extends CustomTypeValues = CustomTypeValues>(
  customTypeParams: CustomTypeParams<T>,
) => Equal<T['configRequired'], true> extends true
  ? {
      <TConfig extends Record<string, any> & T['config']>(
        fieldConfig: TConfig,
      ): FieldBuilder<SQLiteCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TName extends string>(
        dbName: TName,
        fieldConfig: T['config'],
      ): FieldBuilder<SQLiteCustomColumnBuilder<ConvertCustomConfig<TName, T>>>;
    }
  : {
      (): FieldBuilder<SQLiteCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TConfig extends Record<string, any> & T['config']>(
        fieldConfig?: TConfig,
      ): FieldBuilder<SQLiteCustomColumnBuilder<ConvertCustomConfig<'', T>>>;
      <TName extends string>(
        dbName: TName,
        fieldConfig?: T['config'],
      ): FieldBuilder<SQLiteCustomColumnBuilder<ConvertCustomConfig<TName, T>>>;
    };

/** SQLite 列类型工厂集合。 */
export type SqliteField = {
  /** 二进制列。未写 `mode` 时 JS 侧是 `Buffer`。 */
  blob: SqliteBlobFactory;
  /** 自定义列类型。 */
  customType: SqliteCustomTypeFactory;
  /** 整数列，等同 `integer`。 */
  int: SqliteIntegerFactory;
  /** 整数列。可再挂 `.enum()`。 */
  integer: SqliteIntegerFactory;
  /** 任意精度数值列。 */
  numeric: SqliteNumericFactory;
  /** 浮点列。可再挂 `.enum()`。 */
  real: NameOnlyFieldFactory<
    SQLiteRealBuilderInitial<''>,
    SQLiteRealBuilderInitial<string>
  >;
  /** 文本列。可再挂 `.shape()` / `.enum()`。 */
  text: SqliteTextFactory;
};

/** SQLite SQL 类型集合，链式扩展 shape / enum / struct，并隐藏 `$type`。 */
export const sqliteField = {
  blob,
  customType,
  int,
  integer,
  numeric,
  real,
  text,
} as unknown as SqliteField;
