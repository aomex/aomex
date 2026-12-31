import type {
  AnyOfValidator,
  ArrayValidator,
  BigIntValidator,
  BooleanValidator,
  BufferValidator,
  DateValidator,
  Decimal,
  DecimalValidator,
  EmailValidator,
  EnumValidator,
  HashValidator,
  IntValidator,
  IpValidator,
  LiteralValidator,
  LiteralValue,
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
import type { Buffer } from 'node:buffer';
import type { mongo } from 'mongoose';
import type {
  AnyField,
  AnyOfField,
  ArrayField,
  MapField,
  ObjectField,
  StringField,
  TupleField,
} from './field/field';
import type { FieldFlags, InferFieldInput, InferFieldOutput } from './field/types';
import type { ModelOutputRaw, PrettifyValue } from './type-d';
import type { mongooseModelBrand, MongooseModelBrand } from './query/model';
import type { MongoDecimal128Validator, MongoObjectIdValidator } from './validators';

type AnyModel = {
  readonly [mongooseModelBrand]: MongooseModelBrand<
    any,
    Record<string, AnyField>,
    any,
    any,
    Record<string, unknown>
  >;
};

type FieldsOf<M extends AnyModel> = M extends {
  readonly [mongooseModelBrand]: { fields: infer T };
}
  ? T extends Record<string, AnyField>
    ? T
    : never
  : never;

type SchemasOf<M extends AnyModel> = M extends {
  readonly [mongooseModelBrand]: { schemas: infer T };
}
  ? T extends Record<string, unknown>
    ? T
    : never
  : FieldsOf<M>;

type Optionalize<V extends Validator<any>> = V extends { optional: () => infer R }
  ? R extends Validator<any>
    ? R
    : V
  : V;

type Nullize<V extends Validator<any>> = V extends { nullable: () => infer R }
  ? R extends Validator<any>
    ? R
    : V
  : V;

type FlagsOf<T> = T extends AnyField ? T['_flags'] : FieldFlags;
type ValueOf<T> = T extends AnyField ? T['_type'] : never;
type KindOf<T> = T extends AnyField ? T['kind'] : never;

type ApplyInputFlags<V extends Validator<any>, Flags> = Flags extends { nullable: true }
  ? Nullize<Optionalize<V>>
  : Flags extends { optional: true } | { hasDefault: true }
    ? Optionalize<V>
    : V;

type ApplyOutputFlags<V extends Validator<any>, Flags> = Flags extends { nullable: true }
  ? Flags extends { optional: true }
    ? Flags extends { hasDefault: true }
      ? Nullize<V>
      : Nullize<Optionalize<V>>
    : Nullize<V>
  : Flags extends { optional: true }
    ? Flags extends { hasDefault: true }
      ? V
      : Optionalize<V>
    : V;

type InputValidator<T> = ApplyInputFlags<BaseInputValidator<T>, FlagsOf<T>>;

type BaseInputValidator<T> =
  KindOf<T> extends 'string'
    ? T extends StringField<any, any, infer Shape>
      ? StringInputValidator<ValueOf<T>, Shape>
      : StringInputValidator<ValueOf<T>, undefined>
    : KindOf<T> extends 'int'
      ? NumberInputValidator<ValueOf<T>, true>
      : KindOf<T> extends 'number'
        ? NumberInputValidator<ValueOf<T>, false>
        : KindOf<T> extends 'boolean'
          ? BooleanValidator<Extract<ValueOf<T>, boolean>>
          : KindOf<T> extends 'date'
            ? DateValidator<Extract<ValueOf<T>, Date>>
            : KindOf<T> extends 'buffer'
              ? BufferValidator<Extract<ValueOf<T>, Buffer>>
              : KindOf<T> extends 'bigint'
                ? BigIntValidator<Extract<ValueOf<T>, bigint>>
                : KindOf<T> extends 'decimal128'
                  ? MongoDecimal128Validator<Extract<ValueOf<T>, mongo.Decimal128>>
                  : KindOf<T> extends 'objectId'
                    ? MongoObjectIdValidator<Extract<ValueOf<T>, mongo.ObjectId>>
                    : KindOf<T> extends 'uuid'
                      ? UuidValidator<string>
                      : KindOf<T> extends 'literal'
                        ? LiteralValidator<Extract<ValueOf<T>, LiteralValue>>
                        : KindOf<T> extends 'array'
                          ? T extends ArrayField<any, infer Item, any>
                            ? ArrayValidator<
                                InferFieldInput<Item>[],
                                InputValidator<Item>
                              >
                            : Validator<InferFieldInput<T>>
                          : KindOf<T> extends 'tuple'
                            ? T extends TupleField<
                                any,
                                infer Prefix,
                                infer Items,
                                infer Rest,
                                any
                              >
                              ? TupleValidator<
                                  InferFieldInput<T>,
                                  Prefix,
                                  InputValidatorList<Items>,
                                  Rest extends AnyField ? InputValidator<Rest> : undefined
                                >
                              : Validator<InferFieldInput<T>>
                            : KindOf<T> extends 'object'
                              ? T extends ObjectField<
                                  any,
                                  infer Props,
                                  infer Additional,
                                  any
                                >
                                ? ObjectValidator<
                                    InferFieldInput<T>,
                                    InputValidatorProps<Props>,
                                    Additional extends AnyField
                                      ? InputValidator<Additional>
                                      : undefined
                                  >
                                : Validator<InferFieldInput<T>>
                              : KindOf<T> extends 'map'
                                ? T extends MapField<any, infer Value, any>
                                  ? ObjectValidator<
                                      { [K: string]: InferFieldInput<Value> },
                                      undefined,
                                      InputValidator<Value>
                                    >
                                  : Validator<InferFieldInput<T>>
                                : KindOf<T> extends 'anyOf'
                                  ? T extends AnyOfField<any, infer Members, any>
                                    ? AnyOfValidator<
                                        InferFieldInput<T>,
                                        InputValidatorList<Members>
                                      >
                                    : Validator<InferFieldInput<T>>
                                  : Validator<InferFieldInput<T>>;

type NumberInputValidator<V, IsInt extends boolean> =
  number extends Extract<V, number>
    ? IsInt extends true
      ? IntValidator<Extract<V, number>>
      : NumberValidator<Extract<V, number>>
    : EnumValidator<Extract<V, number>>;

type StringInputValidator<V, Shape> = Shape extends 'email'
  ? EmailValidator<Extract<V, string>>
  : Shape extends 'url'
    ? UrlValidator<Extract<V, string>>
    : Shape extends 'ulid'
      ? UlidValidator<Extract<V, string>>
      : Shape extends 'ip'
        ? IpValidator<Extract<V, string>>
        : Shape extends 'hash'
          ? HashValidator<Extract<V, string>>
          : string extends Extract<V, string>
            ? StringValidator<Extract<V, string>>
            : EnumValidator<Extract<V, string>>;

type InputValidatorProps<Props> = {
  [K in keyof Props]: InputValidator<Props[K]>;
};

type InputValidatorList<Items> = Items extends readonly unknown[]
  ? { [I in keyof Items]: InputValidator<Items[I]> }
  : Items;

type OutputValidator<T> = ApplyOutputFlags<BaseOutputValidator<T>, FlagsOf<T>>;

type BaseOutputValidator<T> =
  KindOf<T> extends 'string'
    ? T extends StringField<any, any, infer Shape>
      ? StringInputValidator<ValueOf<T>, Shape>
      : StringInputValidator<ValueOf<T>, undefined>
    : KindOf<T> extends 'int'
      ? NumberInputValidator<ValueOf<T>, true>
      : KindOf<T> extends 'number'
        ? NumberInputValidator<ValueOf<T>, false>
        : KindOf<T> extends 'boolean'
          ? BooleanValidator<Extract<ValueOf<T>, boolean>>
          : KindOf<T> extends 'date'
            ? DateValidator<Extract<ValueOf<T>, Date>>
            : KindOf<T> extends 'buffer'
              ? BufferValidator<Extract<ValueOf<T>, Buffer>>
              : KindOf<T> extends 'bigint'
                ? BigIntValidator<Extract<ValueOf<T>, bigint>>
                : KindOf<T> extends 'objectId'
                  ? MongoObjectIdValidator<Extract<ValueOf<T>, mongo.ObjectId>>
                  : KindOf<T> extends 'decimal128'
                    ? DecimalValidator<Decimal>
                    : KindOf<T> extends 'uuid'
                      ? StringValidator<string>
                      : KindOf<T> extends 'literal'
                        ? LiteralValidator<Extract<ValueOf<T>, LiteralValue>>
                        : KindOf<T> extends 'array'
                          ? T extends ArrayField<any, infer Item, any>
                            ? ArrayValidator<
                                InferRouteOutput<Item>[],
                                OutputValidator<Item>
                              >
                            : Validator<InferRouteOutput<T>>
                          : KindOf<T> extends 'tuple'
                            ? T extends TupleField<
                                any,
                                infer Prefix,
                                infer Items,
                                infer Rest,
                                any
                              >
                              ? TupleValidator<
                                  InferRouteOutput<T>,
                                  Prefix,
                                  OutputValidatorList<Items>,
                                  Rest extends AnyField
                                    ? OutputValidator<Rest>
                                    : undefined
                                >
                              : Validator<InferRouteOutput<T>>
                            : KindOf<T> extends 'object'
                              ? T extends ObjectField<
                                  any,
                                  infer Props,
                                  infer Additional,
                                  any
                                >
                                ? ObjectValidator<
                                    InferRouteOutput<T>,
                                    OutputValidatorProps<Props>,
                                    Additional extends AnyField
                                      ? OutputValidator<Additional>
                                      : undefined
                                  >
                                : Validator<InferRouteOutput<T>>
                              : KindOf<T> extends 'map'
                                ? T extends MapField<any, infer Value, any>
                                  ? ObjectValidator<
                                      { [K: string]: InferRouteOutput<Value> },
                                      undefined,
                                      OutputValidator<Value>
                                    >
                                  : Validator<InferRouteOutput<T>>
                                : KindOf<T> extends 'anyOf'
                                  ? T extends AnyOfField<any, infer Members, any>
                                    ? AnyOfValidator<
                                        InferRouteOutput<T>,
                                        OutputValidatorList<Members>
                                      >
                                    : Validator<InferRouteOutput<T>>
                                  : Validator<InferRouteOutput<T>>;

type OutputValidatorProps<Props> = RemapOutputId<{
  [K in keyof Props]: OutputValidator<Props[K]>;
}>;

type OutputValidatorList<Items> = Items extends readonly unknown[]
  ? { [I in keyof Items]: OutputValidator<Items[I]> }
  : Items;

type InferRouteOutput<T> = JsonizeRoute<InferFieldOutput<T>>;

type JsonizeRouteObject<T> = RemapOutputId<{
  [K in keyof T]: JsonizeRoute<T[K]>;
}>;

type JsonizeRoute<T> = T extends mongo.UUID
  ? string
  : T extends mongo.Decimal128
    ? Decimal
    : T extends mongo.ObjectId | Buffer | bigint | Date
      ? T
      : T extends Map<string, infer V>
        ? { [K: string]: JsonizeRoute<V> }
        : T extends readonly [unknown, ...unknown[]]
          ? { [I in keyof T]: JsonizeRoute<T[I]> }
          : T extends readonly (infer Item)[]
            ? JsonizeRoute<Item>[]
            : T extends object
              ? JsonizeRouteObject<T>
              : T;

/** 把字段表展开成单个对象，hover 直接显示字段。 */
type PrettifyShape<T> = {
  -readonly [K in keyof T]: T[K];
} & {};

/** 写入字段：可空、可选、带默认值的键都可以省略。 */
export type MongooseInputShape<M extends AnyModel> = PrettifyShape<{
  [K in keyof SchemasOf<M>]: InputValidator<SchemasOf<M>[K]>;
}>;

type OutputExtras<M extends AnyModel> = {
  [K in Exclude<keyof ModelOutputRaw<M>, keyof FieldsOf<M> | '_id'>]: DateValidator;
};

type OutputPrimaryKey<M extends AnyModel> = 'id' extends keyof FieldsOf<M>
  ? '_id' extends keyof FieldsOf<M>
    ? unknown
    : { _id: MongoObjectIdValidator }
  : '_id' extends keyof FieldsOf<M>
    ? unknown
    : { id: MongoObjectIdValidator };

type RouteOutputFields<M extends AnyModel> = {
  [K in keyof FieldsOf<M>]: OutputValidator<FieldsOf<M>[K]>;
};

type RemapOutputId<T> = 'id' extends keyof T
  ? T
  : { [K in keyof T as K extends '_id' ? 'id' : K]: T[K] };

/** 路由字段：与 `toMongooseOutput` 对齐。 */
export type MongooseOutputShape<M extends AnyModel> = PrettifyShape<
  OutputPrimaryKey<M> & RemapOutputId<RouteOutputFields<M>> & OutputExtras<M>
>;

/** 经条件类型去掉别名，hover 显示为 `ValidatorSchema<{...}>`，不再带上整个模型。 */
export type MongooseInputSchema<M extends AnyModel> = [M] extends [unknown]
  ? ValidatorSchema<MongooseInputShape<M>>
  : never;

export type MongooseOutputSchema<M extends AnyModel> = [M] extends [unknown]
  ? ValidatorSchema<MongooseOutputShape<M>>
  : never;

export type { InferFieldInput, InferFieldOutput, PrettifyValue };
