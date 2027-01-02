import { rule, type ValidatorToken } from '@aomex/common';
import { ColumnBuilder, type ColumnBuilderBase } from 'drizzle-orm';
import {
  columnMarkKey,
  createShapeMark,
  enumRangesToValues,
  jsonTokenToValidator,
  markColumnBuilder,
  readColumnMark,
  type CompatibleEnumRanges,
  type CompatibleJsonToken,
  type EnumBuilder,
  type EnumColumnBuilder,
  type HashAlgorithmArg,
  type IpVersionArg,
  type JsonBuilder,
  type JsonColumnBuilder,
  type NumberEnumRanges,
  type ShapeBuilder,
  type StringColumnBuilder,
  type StringEnumRanges,
} from './column-extension';

type RuntimeBuilder = ColumnBuilder & {
  config: Record<PropertyKey, unknown>;
  $type: () => unknown;
};

type FieldShapeMethod<TBuilder extends ColumnBuilderBase> = {
  (
    kind: 'email',
  ): FieldBuilder<ShapeBuilder<TBuilder, { kind: 'shape'; shape: 'email' }>>;
  (kind: 'url'): FieldBuilder<ShapeBuilder<TBuilder, { kind: 'shape'; shape: 'url' }>>;
  (kind: 'ulid'): FieldBuilder<ShapeBuilder<TBuilder, { kind: 'shape'; shape: 'ulid' }>>;
  (
    kind: 'ip',
    version: IpVersionArg,
  ): FieldBuilder<
    ShapeBuilder<TBuilder, { kind: 'shape'; shape: 'ip'; version: IpVersionArg }>
  >;
  (
    kind: 'hash',
    algorithm: HashAlgorithmArg,
  ): FieldBuilder<
    ShapeBuilder<TBuilder, { kind: 'shape'; shape: 'hash'; algorithm: HashAlgorithmArg }>
  >;
};

type FieldEnumMethod<TBuilder extends ColumnBuilderBase> = {
  <const TRanges extends StringEnumRanges>(
    ranges: TRanges & CompatibleEnumRanges<TBuilder, TRanges>,
  ): FieldBuilder<EnumBuilder<TBuilder, TRanges>>;
  <const TRanges extends NumberEnumRanges>(
    ranges: TRanges & CompatibleEnumRanges<TBuilder, TRanges>,
  ): FieldBuilder<EnumBuilder<TBuilder, TRanges>>;
};

type FieldStructMethod<TBuilder extends ColumnBuilderBase> = <
  TToken extends ValidatorToken,
>(
  token: TToken & CompatibleJsonToken<TBuilder, TToken>,
) => FieldBuilder<JsonBuilder<TBuilder, TToken>>;

type PickDefined<T> = {
  [K in keyof T as [T[K]] extends [never] ? never : K]: T[K];
};

type ColumnMarkOfBuilder<TBuilder> = TBuilder extends {
  _: { readonly [columnMarkKey]: infer TMark };
}
  ? TMark
  : never;

type HasColumnMark<TBuilder> = [ColumnMarkOfBuilder<TBuilder>] extends [never]
  ? false
  : true;

type FieldExtensions<TBuilder extends ColumnBuilderBase> =
  HasColumnMark<TBuilder> extends true
    ? unknown
    : PickDefined<{
        /**
         * 给字符串列挂上形态校验。一列只能挂一次；数组列作用到最内层元素。
         *
         * - `'email'` / `'url'` / `'ulid'`：只需传入形态名
         * - `'ip'`：第二个参数是 IP 版本
         * - `'hash'`：第二个参数是摘要算法
         */
        shape: StringColumnBuilder<TBuilder> extends never
          ? never
          : FieldShapeMethod<TBuilder>;
        /**
         * 把列取值收成枚举。一列只能挂一次；数组列作用到最内层元素。
         *
         * - 字符串列：字符串列表，或值为字符串的枚举对象
         * - 数字列：数字列表，或枚举对象
         */
        enum: EnumColumnBuilder<TBuilder> extends never
          ? never
          : FieldEnumMethod<TBuilder>;
        /**
         * 给 json 列挂上结构校验。可传入 `rule`、字段表或 `schema()`。
         * 数组 json 列传入对应的数组结构。一列只能挂一次。
         */
        struct: JsonColumnBuilder<TBuilder> extends never
          ? never
          : FieldStructMethod<TBuilder>;
      }>;

type ArrayCallBaseBuilder<TResult> = TResult extends {
  _: { baseBuilder: infer TBase };
}
  ? TBase
  : never;

/** `.array()` 的结果以父 builder 为 baseBuilder；`notNull` 等不会换掉这一层。 */
type IsArrayCall<TParent, TResult> = [ArrayCallBaseBuilder<TResult>] extends [never]
  ? false
  : TParent extends ArrayCallBaseBuilder<TResult>
    ? true
    : ArrayCallBaseBuilder<TResult> extends TParent
      ? true
      : false;

type CarryParentBrand<TParent, TResult> = TResult extends ColumnBuilderBase
  ? TParent extends { _: infer TParentConfig }
    ? FieldBuilder<
        TResult &
          (TParentConfig extends { readonly [columnMarkKey]: infer TMark }
            ? { _: { readonly [columnMarkKey]: TMark } }
            : unknown) &
          (TParentConfig extends { $type: infer TType }
            ? {
                _: {
                  $type: IsArrayCall<TParent, TResult> extends true
                    ? Array<TType>
                    : TType;
                };
              }
            : unknown)
      >
    : FieldBuilder<TResult>
  : TResult;

type FieldArrayMethod<TBuilder> = <TSize extends number | undefined = undefined>(
  size?: TSize,
) => CarryParentBrand<
  TBuilder,
  TBuilder extends { array: (size?: TSize) => infer TResult } ? TResult : never
>;

type FieldDefaultMethod<TBuilder> = TBuilder extends {
  default: (value: infer TDeclared) => infer TResult;
}
  ? <const TValue extends TDeclared>(value: TValue) => CarryParentBrand<TBuilder, TResult>
  : never;

type RemapBuilderMembers<TBuilder> = {
  [K in keyof TBuilder as K extends '$type' ? never : K]: K extends 'array'
    ? FieldArrayMethod<TBuilder>
    : K extends 'default'
      ? FieldDefaultMethod<TBuilder>
      : TBuilder[K] extends (...args: infer TArgs) => infer TResult
        ? (...args: TArgs) => CarryParentBrand<TBuilder, TResult>
        : TBuilder[K];
};

/**
 * 列 builder 的类型扩展：保留 drizzle 链式 API，隐藏 `$type`，并按数据类型挂上 shape / enum / struct。
 * 一列只能挂一次扩展；挂上之后这三个方法从类型上消失。
 */
export type FieldBuilder<TBuilder> = RemapBuilderMembers<TBuilder> &
  (TBuilder extends ColumnBuilderBase ? FieldExtensions<TBuilder> : unknown);

/** 把源列上的扩展标记复制到 `.array()` 生成的数组列。 */
export const copyMarkToArrayBuilder = (source: object, target: object) => {
  const mark = readColumnMark(source);
  if (!mark) return;
  const nextMark =
    mark.kind === 'json'
      ? { kind: 'json' as const, validator: rule.array(mark.validator) }
      : mark;
  markColumnBuilder(target as ColumnBuilderBase, nextMark);
  if (mark.kind === 'enum' || mark.kind === 'json') {
    (target as RuntimeBuilder).$type();
  }
};

const columnBuilderProto = ColumnBuilder.prototype as RuntimeBuilder & {
  shape: (
    kind: 'email' | 'url' | 'ulid' | 'ip' | 'hash',
    extra?: IpVersionArg | HashAlgorithmArg,
  ) => RuntimeBuilder;
  enum: (ranges: StringEnumRanges | NumberEnumRanges) => RuntimeBuilder;
  struct: (token: ValidatorToken) => RuntimeBuilder;
};

/** 给字符串列挂上邮箱、URL 等形态校验。 */
columnBuilderProto.shape = function (kind, extra) {
  markColumnBuilder(this, createShapeMark(kind, extra));
  return this;
};

/** 把列取值收成枚举。 */
columnBuilderProto.enum = function (ranges) {
  markColumnBuilder(this, {
    kind: 'enum',
    values: enumRangesToValues(ranges),
  });
  this.$type();
  return this;
};

/** 给 json 列挂上结构校验。 */
columnBuilderProto.struct = function (token) {
  markColumnBuilder(this, {
    kind: 'json',
    validator: jsonTokenToValidator(token),
  });
  this.$type();
  return this;
};

/** 仅接受可选列名的 SQL 类型工厂。 */
export type NameOnlyFieldFactory<
  TEmpty extends ColumnBuilderBase,
  TNamed extends ColumnBuilderBase,
> = {
  (): FieldBuilder<TEmpty>;
  <TName extends string>(name: TName): FieldBuilder<TNamed & { _: { name: TName } }>;
};

/** 配置必须是对象，避免字符串因带有 `length` 被当成 `{ length: number }`。 */
type FieldConfig<TConfig> = TConfig & object;

/** 列名与配置都可选的 SQL 类型工厂。 */
export type OptionalConfigFieldFactory<
  TEmpty extends ColumnBuilderBase,
  TNamed extends ColumnBuilderBase,
  TConfig,
> = {
  (): FieldBuilder<TEmpty>;
  <const TCfg extends TConfig>(config: FieldConfig<TCfg>): FieldBuilder<TEmpty>;
  <TName extends string>(name: TName): FieldBuilder<TNamed & { _: { name: TName } }>;
  <TName extends string, const TCfg extends TConfig>(
    name: TName,
    config: FieldConfig<TCfg>,
  ): FieldBuilder<TNamed & { _: { name: TName } }>;
};

/** 必须传入配置的 SQL 类型工厂。 */
export type RequiredConfigFieldFactory<
  TEmpty extends ColumnBuilderBase,
  TNamed extends ColumnBuilderBase,
  TConfig,
> = {
  <const TCfg extends TConfig>(config: FieldConfig<TCfg>): FieldBuilder<TEmpty>;
  <TName extends string, const TCfg extends TConfig>(
    name: TName,
    config: FieldConfig<TCfg>,
  ): FieldBuilder<TNamed & { _: { name: TName } }>;
};
