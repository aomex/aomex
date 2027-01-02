import {
  enumLikeToRanges,
  rule,
  toValidator,
  type EnumLike,
  type EnumLikeValues,
  type HashValidator,
  type IpValidator,
  type NormalizeValidatorToken,
  type Validator,
  type ValidatorToken,
} from '@aomex/common';
import type { $Type, ColumnBuilderBase } from 'drizzle-orm';

/** 挂在列 config 上的扩展标记，建表后仍能读到。 */
export const columnMarkKey: unique symbol = Symbol('aomex.drizzle.columnMark');

export type StringShapeKind = 'email' | 'url' | 'ulid' | 'ip' | 'hash';
export type IpVersionArg =
  IpValidator.Version | [IpValidator.Version, ...IpValidator.Version[]];
export type HashAlgorithmArg = HashValidator.Algorithm;

type StringColumnType =
  | 'PgText'
  | 'PgVarchar'
  | 'PgChar'
  | 'MySqlText'
  | 'MySqlVarChar'
  | 'MySqlChar'
  | 'SQLiteText'
  | 'SingleStoreText'
  | 'SingleStoreVarChar'
  | 'SingleStoreChar';

export type ShapeMark =
  | { readonly kind: 'shape'; readonly shape: 'email' }
  | { readonly kind: 'shape'; readonly shape: 'url' }
  | { readonly kind: 'shape'; readonly shape: 'ulid' }
  | { readonly kind: 'shape'; readonly shape: 'ip'; readonly version: IpVersionArg }
  | {
      readonly kind: 'shape';
      readonly shape: 'hash';
      readonly algorithm: HashAlgorithmArg;
    };

export type EnumMarkValues =
  readonly (string | number)[] | Record<string, string | number>;

export type EnumMark<TValues extends EnumMarkValues = EnumMarkValues> = {
  readonly kind: 'enum';
  readonly values: TValues;
};

export type JsonMark<
  TValidator extends Validator<any> = Validator<any>,
  TToken = unknown,
> = {
  readonly kind: 'json';
  readonly validator: TValidator;
  readonly token?: TToken;
};

export type ColumnMark = ShapeMark | EnumMark | JsonMark;

type ColumnBuilderData<TBuilder extends ColumnBuilderBase> = TBuilder['_'] extends {
  $type: infer TType;
}
  ? TType
  : TBuilder['_']['data'];

type ColumnBuilderDataType<TBuilder extends ColumnBuilderBase> =
  TBuilder['_']['dataType'];

type JsonObjectColumnType = 'PgPointObject' | 'PgGeometryObject' | 'PgLineABC';

/** 只有真正的 PgArray 才带 baseBuilder；vector / point 等虽是 array 数据，但不能当数组列扩展。 */
type PgArrayBaseConfig<TBuilder extends ColumnBuilderBase> = TBuilder['_'] extends {
  columnType: 'PgArray';
  baseBuilder: infer TBase;
}
  ? TBase
  : never;

type IsPgArrayBuilder<TBuilder extends ColumnBuilderBase> = [
  PgArrayBaseConfig<TBuilder>,
] extends [never]
  ? false
  : true;

type ConfigOf<T> = T extends { _: infer TConfig } ? TConfig : T;

/** 沿 `PgArray.baseBuilder` 走到最内层非数组列配置。 */
type PgArrayLeafConfigFrom<TConfig> = TConfig extends {
  columnType: 'PgArray';
  baseBuilder: infer TBase;
}
  ? PgArrayLeafConfigFrom<ConfigOf<TBase>>
  : TConfig;

type PgArrayLeafConfig<TBuilder extends ColumnBuilderBase> = PgArrayLeafConfigFrom<
  ConfigOf<PgArrayBaseConfig<TBuilder>>
>;

type PgArrayLeafColumnType<TBuilder extends ColumnBuilderBase> =
  PgArrayLeafConfig<TBuilder> extends { columnType: infer TColumnType }
    ? TColumnType
    : never;

type PgArrayLeafDataType<TBuilder extends ColumnBuilderBase> =
  PgArrayLeafConfig<TBuilder> extends { dataType: infer TDataType } ? TDataType : never;

type PgArrayLeafData<TBuilder extends ColumnBuilderBase> =
  PgArrayLeafConfig<TBuilder> extends { data: infer TData } ? TData : never;

type ArrayLeafData<T> = T extends readonly (infer TItem)[] ? ArrayLeafData<TItem> : T;

type NestedArrayData<TData, TValue> = TData extends readonly unknown[]
  ? Array<NestedArrayData<TData[number], TValue>>
  : TValue;

type EnumValuesOf<T> = T extends { enumValues: infer TEnum }
  ? TEnum
  : T extends { _: infer TInner }
    ? EnumValuesOf<TInner>
    : never;

/** drizzle `{ enum: ['a', 'b'] }` 会把 enumValues 收成字面量元组；普通字符串列仍是 `string`。 */
type HasLiteralStringEnum<T> =
  EnumValuesOf<T> extends infer TEnum
    ? [TEnum] extends [never]
      ? false
      : [TEnum] extends [undefined]
        ? false
        : TEnum extends readonly string[]
          ? string extends TEnum[number]
            ? false
            : true
          : false
    : false;

type HasLiteralStringEnumBuilder<TBuilder extends ColumnBuilderBase> =
  HasLiteralStringEnum<TBuilder> extends true
    ? true
    : HasLiteralStringEnum<PgArrayLeafConfig<TBuilder>>;

export type StringColumnBuilder<TBuilder extends ColumnBuilderBase> =
  HasLiteralStringEnumBuilder<TBuilder> extends true
    ? never
    : TBuilder['_']['columnType'] extends StringColumnType
      ? ColumnBuilderData<TBuilder> extends string
        ? TBuilder
        : never
      : IsPgArrayBuilder<TBuilder> extends true
        ? PgArrayLeafColumnType<TBuilder> extends StringColumnType
          ? ColumnBuilderData<TBuilder> extends readonly unknown[]
            ? TBuilder
            : never
          : never
        : never;

export type EnumColumnBuilder<TBuilder extends ColumnBuilderBase> =
  HasLiteralStringEnumBuilder<TBuilder> extends true
    ? never
    : TBuilder['_']['columnType'] extends StringColumnType
      ? ColumnBuilderData<TBuilder> extends string
        ? TBuilder
        : never
      : ColumnBuilderDataType<TBuilder> extends 'number'
        ? ColumnBuilderData<TBuilder> extends number
          ? TBuilder
          : never
        : IsPgArrayBuilder<TBuilder> extends true
          ? PgArrayLeafColumnType<TBuilder> extends StringColumnType
            ? ColumnBuilderData<TBuilder> extends readonly unknown[]
              ? TBuilder
              : never
            : PgArrayLeafData<TBuilder> extends number
              ? ColumnBuilderData<TBuilder> extends readonly unknown[]
                ? TBuilder
                : never
              : never
          : never;

export type JsonColumnBuilder<TBuilder extends ColumnBuilderBase> =
  ColumnBuilderDataType<TBuilder> extends 'json'
    ? TBuilder['_']['columnType'] extends JsonObjectColumnType
      ? never
      : TBuilder
    : IsPgArrayBuilder<TBuilder> extends true
      ? PgArrayLeafDataType<TBuilder> extends 'json'
        ? PgArrayLeafColumnType<TBuilder> extends JsonObjectColumnType
          ? never
          : TBuilder
        : never
      : never;

type NonNullableValidatorToken<TToken extends ValidatorToken> =
  null extends Validator.Infer<TToken>
    ? never
    : undefined extends Validator.Infer<TToken>
      ? never
      : TToken;

export type CompatibleJsonToken<
  TBuilder extends ColumnBuilderBase,
  TToken extends ValidatorToken,
> =
  Validator.Infer<TToken> extends ColumnBuilderData<TBuilder>
    ? TToken & NonNullableValidatorToken<TToken>
    : never;

export type EnumValueOf<TRanges> = TRanges extends EnumLike
  ? EnumLikeValues<TRanges>
  : TRanges extends readonly (infer TValue)[]
    ? TValue
    : never;

export type CompatibleEnumRanges<
  TBuilder extends ColumnBuilderBase,
  TRanges extends readonly (string | number)[] | EnumLike,
> =
  EnumValueOf<TRanges> extends ArrayLeafData<ColumnBuilderData<TBuilder>>
    ? TRanges
    : never;

export type EnumColumnData<
  TBuilder extends ColumnBuilderBase,
  TValue extends string | number,
> = NestedArrayData<ColumnBuilderData<TBuilder>, TValue>;

type RuntimeColumnBuilder<TBuilder extends ColumnBuilderBase> = {
  config: Record<PropertyKey, unknown>;
  $type: <TType>() => $Type<TBuilder, TType>;
};

/** 建表后列 `_` 上仍能读到的扩展标记。 */
export type ColumnMarkHolder<TMark extends ColumnMark = ColumnMark> = {
  readonly [columnMarkKey]: TMark;
};

export type ShapeBuilder<
  TBuilder extends ColumnBuilderBase,
  TMark extends ShapeMark,
> = TBuilder & {
  _: ColumnMarkHolder<TMark>;
};

export type EnumBuilder<
  TBuilder extends ColumnBuilderBase,
  TRanges extends StringEnumRanges | NumberEnumRanges,
> = $Type<
  TBuilder,
  EnumColumnData<TBuilder, Extract<EnumValueOf<TRanges>, string | number>>
> & {
  _: ColumnMarkHolder<EnumMark<TRanges>>;
};

export type JsonBuilder<
  TBuilder extends ColumnBuilderBase,
  TToken extends ValidatorToken,
> = $Type<TBuilder, Validator.Infer<TToken>> & {
  _: ColumnMarkHolder<JsonMark<NormalizeValidatorToken<TToken>, TToken>>;
};

export type StringEnumRanges =
  readonly [string, ...string[]] | (EnumLike & Record<string, string>);
export type NumberEnumRanges = readonly [number, ...number[]] | EnumLike;

/** 把扩展标记写到列 builder 的 config 上。 */
export const markColumnBuilder = <TBuilder extends ColumnBuilderBase>(
  builder: TBuilder,
  mark: ColumnMark,
): TBuilder & RuntimeColumnBuilder<TBuilder> => {
  const columnBuilder = builder as TBuilder & RuntimeColumnBuilder<TBuilder>;
  columnBuilder.config[columnMarkKey] = mark;
  return columnBuilder;
};

/** 按 shape 参数生成标记。 */
export const createShapeMark = (
  kind: StringShapeKind,
  extra?: IpVersionArg | HashAlgorithmArg,
): ShapeMark => {
  if (kind === 'ip') {
    return { kind: 'shape', shape: 'ip', version: extra as IpVersionArg };
  }
  if (kind === 'hash') {
    return { kind: 'shape', shape: 'hash', algorithm: extra as HashAlgorithmArg };
  }
  return { kind: 'shape', shape: kind };
};

/** 把枚举入参收成取值列表。 */
export const enumRangesToValues = (
  ranges: readonly (string | number)[] | EnumLike,
): (string | number)[] =>
  Array.isArray(ranges) ? [...ranges] : enumLikeToRanges(ranges as EnumLike);

/** 把 json 结构收成校验器。 */
export const jsonTokenToValidator = (token: ValidatorToken): Validator =>
  toValidator(token);

/** 从已建好的列上取出扩展标记；没有标记则返回 undefined。 */
export function readColumnMark(column: object): ColumnMark | undefined {
  const config = (column as { config?: unknown }).config;
  if (!config || typeof config !== 'object') return undefined;
  const value = (config as Record<PropertyKey, unknown>)[columnMarkKey];
  if (!value || typeof value !== 'object') return undefined;
  const mark = value as ColumnMark;
  if (mark.kind === 'shape' || mark.kind === 'enum' || mark.kind === 'json') {
    return mark;
  }
  return undefined;
}

/** 按 shape 标记生成对应校验器。 */
export function shapeValidator(mark: ShapeMark): Validator {
  if (mark.shape === 'email') return rule.email();
  if (mark.shape === 'url') return rule.url();
  if (mark.shape === 'ulid') return rule.ulid();
  if (mark.shape === 'ip') return rule.ip(mark.version);
  return rule.hash(mark.algorithm);
}
