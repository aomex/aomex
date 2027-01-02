import type {
  AllOfValidator,
  AnyOfValidator,
  AnyValidator,
  ArrayValidator,
  BigIntValidator,
  BooleanValidator,
  BufferValidator,
  DateValidator,
  EmailValidator,
  EnumValidator,
  HashValidator,
  IntValidator,
  IpValidator,
  NumberValidator,
  ObjectValidator,
  StringValidator,
  TupleValidator,
  UlidValidator,
  UrlValidator,
  UuidValidator,
  Validator,
  ValidatorSchema,
} from '@aomex/common';
import type { Column } from 'drizzle-orm';
import type { Table } from 'drizzle-orm';
import type { View } from 'drizzle-orm';
import {
  columnMarkKey,
  type ColumnMark,
  type EnumMark,
  type EnumValueOf,
  type JsonMark,
  type ShapeMark,
} from './column-extension';

type ColumnData<TColumn extends Column> = TColumn['_']['data'];

type IntegerColumnType =
  | 'PgSmallInt'
  | 'PgSmallSerial'
  | 'PgInteger'
  | 'PgSerial'
  | 'PgBigInt53'
  | 'PgBigSerial53'
  | 'MySqlTinyInt'
  | 'MySqlSmallInt'
  | 'MySqlMediumInt'
  | 'MySqlInt'
  | 'MySqlSerial'
  | 'MySqlBigInt53'
  | 'MySqlYear'
  | 'SingleStoreTinyInt'
  | 'SingleStoreSmallInt'
  | 'SingleStoreMediumInt'
  | 'SingleStoreInt'
  | 'SingleStoreSerial'
  | 'SingleStoreBigInt53'
  | 'SingleStoreYear'
  | 'SQLiteInteger';

type TuplePointColumnType = 'PgPointTuple' | 'PgGeometry';
type VectorColumnType = 'PgVector' | 'PgHalfVector' | 'SingleStoreVector';
type ObjectEnumColumnType = 'PgEnumObjectColumn' | 'MySqlEnumObjectColumn';
type PointObjectColumnType = 'PgPointObject' | 'PgGeometryObject';

type EnumValues<TColumn extends Column> = TColumn['_']['enumValues'];

type LiteralEnumValue<TColumn extends Column> =
  EnumValues<TColumn> extends readonly string[]
    ? string extends EnumValues<TColumn>[number]
      ? never
      : EnumValues<TColumn>[number]
    : never;

type StringColumnValidator<TColumn extends Column> = [LiteralEnumValue<TColumn>] extends [
  never,
]
  ? TColumn['_']['columnType'] extends ObjectEnumColumnType
    ? EnumValidator<Extract<ColumnData<TColumn>, string>>
    : StringValidator<Extract<ColumnData<TColumn>, string>>
  : EnumValidator<LiteralEnumValue<TColumn>>;

/** 把条件类型推出来的 `AllOfValidator` 收成已实例化的校验器，hover 与比较都直接看到值类型。 */
type InstantiateValidator<TValidator> = [TValidator] extends [
  AllOfValidator<infer TValue>,
]
  ? AllOfValidator<TValue>
  : TValidator;

/** 把字段表展开成单个对象，hover 直接显示字段。 */
type PrettifyShape<T> = {
  -readonly [K in keyof T]: InstantiateValidator<T[K]>;
} & {};

type JsonData<TColumn extends Column> = [unknown] extends [ColumnData<TColumn>]
  ? unknown[] | { [K: string]: unknown }
  : ColumnData<TColumn>;

type JsonColumnValidator<TColumn extends Column> =
  TColumn['_']['columnType'] extends PointObjectColumnType
    ? ObjectValidator<{ x: number; y: number }>
    : TColumn['_']['columnType'] extends 'PgLineABC'
      ? ObjectValidator<{ a: number; b: number; c: number }>
      : TColumn['_']['dataType'] extends 'json'
        ? AnyOfValidator<JsonData<TColumn>>
        : AnyValidator<ColumnData<TColumn>>;

type ArrayColumnValidator<TColumn extends Column> =
  TColumn['_']['columnType'] extends TuplePointColumnType
    ? TupleValidator<[number, number]>
    : TColumn['_']['columnType'] extends 'PgLine'
      ? TupleValidator<[number, number, number]>
      : TColumn['_']['columnType'] extends VectorColumnType
        ? ArrayValidator<number[]>
        : ArrayValidator<Extract<ColumnData<TColumn>, unknown[]>>;

type InherentColumnValidator<TColumn extends Column> =
  TColumn['_']['columnType'] extends 'PgUUID'
    ? UuidValidator<Extract<ColumnData<TColumn>, string>>
    : TColumn['_']['columnType'] extends 'PgArray'
      ? ArrayColumnValidator<TColumn>
      : TColumn['_']['dataType'] extends 'array'
        ? ArrayColumnValidator<TColumn>
        : TColumn['_']['dataType'] extends 'string'
          ? StringColumnValidator<TColumn>
          : TColumn['_']['dataType'] extends 'number'
            ? TColumn['_']['columnType'] extends IntegerColumnType
              ? IntValidator<Extract<ColumnData<TColumn>, number>>
              : NumberValidator<Extract<ColumnData<TColumn>, number>>
            : TColumn['_']['dataType'] extends 'boolean'
              ? BooleanValidator<Extract<ColumnData<TColumn>, boolean>>
              : TColumn['_']['dataType'] extends 'bigint'
                ? BigIntValidator<Extract<ColumnData<TColumn>, bigint>>
                : TColumn['_']['dataType'] extends 'date'
                  ? DateValidator<Extract<ColumnData<TColumn>, Date>>
                  : TColumn['_']['dataType'] extends 'buffer'
                    ? BufferValidator<Extract<ColumnData<TColumn>, Buffer>>
                    : JsonColumnValidator<TColumn>;

type ColumnMarkOf<TColumn extends Column> = TColumn['_'] extends {
  readonly [columnMarkKey]: infer TMark;
}
  ? TMark extends ColumnMark
    ? TMark
    : never
  : never;

type IsPlainJsonColumn<TColumn extends Column> = TColumn['_']['dataType'] extends 'json'
  ? TColumn['_']['columnType'] extends PointObjectColumnType | 'PgLineABC'
    ? false
    : true
  : false;

type IsArrayColumn<TColumn extends Column> = TColumn['_']['columnType'] extends 'PgArray'
  ? true
  : TColumn['_']['dataType'] extends 'array'
    ? true
    : false;

type ShapeColumnValidator<TMark extends ShapeMark> = TMark extends {
  shape: 'email';
}
  ? EmailValidator<string>
  : TMark extends { shape: 'url' }
    ? UrlValidator<string>
    : TMark extends { shape: 'ulid' }
      ? UlidValidator<string>
      : TMark extends { shape: 'ip' }
        ? IpValidator<string>
        : HashValidator<string>;

type EnumColumnValidator<TMark extends EnumMark> =
  TMark extends EnumMark<infer TValues>
    ? EnumValidator<EnumValueOf<TValues>>
    : EnumValidator<string>;

type MarkedColumnValidator<TColumn extends Column, TMark extends ColumnMark> =
  TMark extends JsonMark<infer TValidator>
    ? IsPlainJsonColumn<TColumn> extends true
      ? TValidator
      : IsArrayColumn<TColumn> extends true
        ? ArrayValidator<Extract<ColumnData<TColumn>, unknown[]>>
        : AllOfValidator<
            Validator.Infer<InherentColumnValidator<TColumn>> &
              Validator.Infer<TValidator>
          >
    : TMark extends ShapeMark
      ? IsArrayColumn<TColumn> extends true
        ? ArrayValidator<Extract<ColumnData<TColumn>, unknown[]>>
        : ShapeColumnValidator<TMark>
      : TMark extends EnumMark
        ? IsArrayColumn<TColumn> extends true
          ? ArrayValidator<Extract<ColumnData<TColumn>, unknown[]>>
          : EnumColumnValidator<TMark>
        : InherentColumnValidator<TColumn>;

type BaseColumnValidator<TColumn extends Column> = [ColumnMarkOf<TColumn>] extends [never]
  ? InherentColumnValidator<TColumn>
  : ColumnMarkOf<TColumn> extends ColumnMark
    ? MarkedColumnValidator<TColumn, ColumnMarkOf<TColumn>>
    : InherentColumnValidator<TColumn>;

type WithNullable<
  TValidator extends Validator<any>,
  TColumn extends Column,
> = TColumn['_']['notNull'] extends true
  ? TValidator
  : TValidator extends { nullable: () => infer TNext }
    ? TNext extends Validator<any>
      ? TNext
      : TValidator
    : TValidator;

type WithOptional<TValidator extends Validator<any>> = TValidator extends {
  optional: () => infer TNext;
}
  ? TNext extends Validator<any>
    ? TNext
    : TValidator
  : TValidator;

type IsAlwaysGenerated<TColumn extends Column> = TColumn['_']['generated'] extends {
  type: 'always';
}
  ? true
  : TColumn['_']['identity'] extends 'always'
    ? true
    : false;

type IsInsertOptional<TColumn extends Column> = TColumn['_']['hasDefault'] extends true
  ? true
  : TColumn['_']['notNull'] extends true
    ? false
    : true;

type InputColumnValidator<TColumn extends Column> =
  IsInsertOptional<TColumn> extends true
    ? WithOptional<WithNullable<BaseColumnValidator<TColumn>, TColumn>>
    : WithNullable<BaseColumnValidator<TColumn>, TColumn>;

type OutputColumnValidator<TColumn extends Column> = WithNullable<
  BaseColumnValidator<TColumn>,
  TColumn
>;

export type DrizzleInputShape<TTable extends Table> = PrettifyShape<{
  [
    K in keyof TTable['_']['columns'] as IsAlwaysGenerated<
      TTable['_']['columns'][K]
    > extends true
      ? never
      : K
  ]: InputColumnValidator<TTable['_']['columns'][K]>;
}>;

export type DrizzleOutputShape<TTable extends Table> = PrettifyShape<{
  [K in keyof TTable['_']['columns']]: OutputColumnValidator<TTable['_']['columns'][K]>;
}>;

type ViewFieldValidator<TField> = TField extends Column
  ? OutputColumnValidator<TField>
  : TField extends { readonly _: { readonly type: infer TData } }
    ? AnyValidator<TData>
    : AnyValidator;

export type DrizzleViewOutputShape<TView extends View> = PrettifyShape<{
  [K in keyof TView['_']['selectedFields']]: ViewFieldValidator<
    TView['_']['selectedFields'][K]
  >;
}>;

/** 经条件类型去掉别名，hover 能直接看到校验器。 */
export type DrizzleInputSchema<TTable extends Table> = [TTable] extends [unknown]
  ? ValidatorSchema<DrizzleInputShape<TTable>>
  : never;

export type DrizzleOutputSchema<TEntity extends Table | View> = [TEntity] extends [
  unknown,
]
  ? TEntity extends Table
    ? ValidatorSchema<DrizzleOutputShape<TEntity>>
    : TEntity extends View
      ? ValidatorSchema<DrizzleViewOutputShape<TEntity>>
      : never
  : never;

type EnumValueTuple = readonly [string, ...string[]];

type EnumBuilderData<T> = T extends {
  readonly _: { readonly data: infer TData };
}
  ? Extract<TData, string>
  : string;

/**
 * 从 Drizzle 枚举、枚举列 builder 或 `{ enumValues }` 抽出取值联合。
 */
export type DrizzleEnumValue<T> = T extends {
  readonly enumValues: infer TValues;
}
  ? TValues extends EnumValueTuple
    ? TValues[number]
    : TValues extends readonly string[]
      ? T extends (...args: never[]) => infer TBuilder
        ? EnumBuilderData<TBuilder>
        : string
      : never
  : T extends {
        readonly _: { readonly enumValues: infer TValues; readonly data: infer TData };
      }
    ? TValues extends EnumValueTuple
      ? TValues[number]
      : Extract<TData, string>
    : never;

export type DrizzleEnumSource =
  | { readonly enumValues: readonly string[] }
  | {
      readonly _: {
        readonly enumValues?: unknown;
        readonly data?: unknown;
      };
    };
