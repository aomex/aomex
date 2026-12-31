import type {
  AnyOfValidator,
  AnyValidator,
  ArrayValidator,
  BigIntValidator,
  BooleanValidator,
  BufferValidator,
  DateValidator,
  EnumValidator,
  IntValidator,
  NumberValidator,
  ObjectValidator,
  StringValidator,
  TupleValidator,
  UuidValidator,
  Validator,
  ValidatorSchema,
} from '@aomex/common';
import type { Column } from 'drizzle-orm';
import type { Table } from 'drizzle-orm';
import type { View } from 'drizzle-orm';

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

type ArrayColumnValidator<TColumn extends Column> =
  TColumn['_']['columnType'] extends TuplePointColumnType
    ? TupleValidator<[number, number]>
    : TColumn['_']['columnType'] extends 'PgLine'
      ? TupleValidator<[number, number, number]>
      : TColumn['_']['columnType'] extends VectorColumnType
        ? ArrayValidator<number[]>
        : ArrayValidator<Extract<ColumnData<TColumn>, unknown[]>>;

type JsonValue = unknown[] | { [K: string]: unknown };

type JsonData<TColumn extends Column> = [unknown] extends [ColumnData<TColumn>]
  ? JsonValue
  : ColumnData<TColumn>;

type JsonColumnValidator<TColumn extends Column> =
  TColumn['_']['columnType'] extends PointObjectColumnType
    ? ObjectValidator<{ x: number; y: number }>
    : TColumn['_']['columnType'] extends 'PgLineABC'
      ? ObjectValidator<{ a: number; b: number; c: number }>
      : TColumn['_']['dataType'] extends 'json'
        ? AnyOfValidator<JsonData<TColumn>>
        : AnyValidator<ColumnData<TColumn>>;

type BaseColumnValidator<TColumn extends Column> =
  TColumn['_']['columnType'] extends 'PgUUID'
    ? UuidValidator<Extract<ColumnData<TColumn>, string>>
    : TColumn['_']['columnType'] extends 'PgArray'
      ? ArrayValidator<Extract<ColumnData<TColumn>, unknown[]>>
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

export type DrizzleInputShape<TTable extends Table> = {
  [
    K in keyof TTable['_']['columns'] as IsAlwaysGenerated<
      TTable['_']['columns'][K]
    > extends true
      ? never
      : K
  ]: InputColumnValidator<TTable['_']['columns'][K]>;
};

export type DrizzleOutputShape<TTable extends Table> = {
  [K in keyof TTable['_']['columns']]: OutputColumnValidator<TTable['_']['columns'][K]>;
};

type ViewField = Column | { readonly _: { readonly type: unknown } };

type ViewFieldValidator<TField> = TField extends Column
  ? OutputColumnValidator<TField>
  : TField extends { readonly _: { readonly type: infer TData } }
    ? AnyValidator<TData>
    : AnyValidator;

export type DrizzleViewOutputShape<TView extends View> = {
  [K in keyof TView['_']['selectedFields']]: ViewFieldValidator<
    TView['_']['selectedFields'][K] & ViewField
  >;
};

export type DrizzleInputSchema<TTable extends Table> = ValidatorSchema<
  DrizzleInputShape<TTable>
>;

export type DrizzleOutputSchema<TEntity extends Table | View> = TEntity extends Table
  ? ValidatorSchema<DrizzleOutputShape<TEntity>>
  : TEntity extends View
    ? ValidatorSchema<DrizzleViewOutputShape<TEntity>>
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
