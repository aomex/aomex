import type { Validator, ValidatorSchema } from '@aomex/common';
import type { Buffer } from 'node:buffer';
import type { mongo, SchemaOptions } from 'mongoose';
import type {
  AnyField,
  AnyOfField,
  ArrayField,
  MongooseField,
  MapField,
  ObjectField,
  TupleField,
} from './field/field';
import type {
  InferFieldInputTable,
  InferFieldOutput,
  InferFieldOutputTable,
} from './field/types';
import type { mongooseModelBrand, MongooseModelBrand } from './query/model';

type AnyModel = {
  readonly [mongooseModelBrand]: MongooseModelBrand<
    any,
    Record<string, AnyField>,
    any,
    any,
    Record<string, unknown>
  >;
};

type IsUndefined<T> = [T] extends [undefined] ? true : false;

export type ArrayLikeItemToken<Token> =
  Token extends ArrayField<any, infer Item, any>
    ? Item
    : Token extends TupleField<any, any, infer Items, infer Rest, any>
      ? | (Items extends readonly unknown[] ? Items[number] : never)
        | (Rest extends AnyField ? Rest : never)
      : never;

export type MembersAllArrayLike<Members> = Members extends readonly [
  infer Head,
  ...infer Tail,
]
  ? Head extends ArrayField<any, any, any> | TupleField<any, any, any, any, any>
    ? MembersAllArrayLike<Tail>
    : false
  : true;

type MemberObjectProps<Token> =
  Token extends ObjectField<any, infer Props, any, any>
    ? Props
    : Token extends AnyOfField<any, infer Members, any>
      ? Members extends readonly unknown[]
        ? true extends MembersObjectLike<Members>
          ? CombinatorObjectProps<Members>
          : never
        : never
      : never;

type UnionToIntersection<U> = (U extends unknown ? (arg: U) => void : never) extends (
  arg: infer I,
) => void
  ? I
  : never;

type MembersObjectLike<Members> = Members extends readonly [infer Head, ...infer Tail]
  ? [MemberObjectProps<Head>] extends [never]
    ? false
    : MembersObjectLike<Tail>
  : true;

type CombinatorObjectProps<Members extends readonly unknown[]> = UnionToIntersection<
  {
    [I in keyof Members]: MemberObjectProps<Members[I]> extends never
      ? {}
      : MemberObjectProps<Members[I]>;
  }[number]
>;

/** anyOf 成员都是对象时，按对象字段并集读写。 */
export type IsUnionCombinatorObjectToken<Token> =
  Token extends AnyOfField<any, infer Members, any>
    ? Members extends readonly unknown[]
      ? MembersObjectLike<Members>
      : false
    : false;

/** anyOf 成员都是数组或元组时，按数组读写。 */
export type IsCombinatorArrayToken<Token> =
  Token extends AnyOfField<any, infer Members, any>
    ? Members extends readonly unknown[]
      ? MembersAllArrayLike<Members>
      : false
    : false;

type ArrayLikeTokenItem<Token> =
  Token extends ArrayField<any, infer Item, any>
    ? Item
    : Token extends TupleField<any, any, infer Items, infer Rest, any>
      ? | (Items extends readonly unknown[] ? Items[number] : never)
        | (Rest extends AnyField ? Rest : never)
      : Token extends AnyOfField<any, infer Members, any>
        ? CombinatorArrayItemToken<Members>
        : never;

type CombinatorArrayItemToken<Members> = Members extends readonly [
  infer Head,
  ...infer Tail,
]
  ? ArrayLikeItemToken<Head> | CombinatorArrayItemToken<Tail>
  : never;

type IsArrayLikeToken<Token> = Token extends
  ArrayField<any, any, any> | TupleField<any, any, any, any, any>
  ? true
  : IsCombinatorArrayToken<Token>;

type IsDocumentArrayItem<Item> =
  Item extends ObjectField<any, any, any, any> ? true : false;

type LeanizeUnion<Members> = Members extends readonly [infer Head, ...infer Tail]
  ? LeanizeNested<InferFieldOutput<Head>, Head> | LeanizeUnion<Tail>
  : never;

type LeanizeTupleItems<
  Value extends readonly unknown[],
  Items,
  Rest,
> = Items extends readonly [infer Head, ...infer Tail]
  ? Value extends readonly [infer First, ...infer Remaining]
    ? [LeanizeField<First, Head>, ...LeanizeTupleItems<Remaining, Tail, Rest>]
    : []
  : true extends IsUndefined<Rest>
    ? []
    : LeanizeField<Value[number], Rest>[];

type LeanizeTuple<Value, Items, Rest> = Value extends readonly unknown[]
  ? LeanizeTupleItems<Value, Items, Rest>
  : Value;

type LeanizeNested<Value, Token> =
  Token extends TupleField<any, any, infer Items, infer Rest, any>
    ? LeanizeTuple<Value, Items, Rest>
    : Token extends ArrayField<any, infer Item, any>
      ? // nullable 数组在 lean 结果里仍可能是 `null`，不能收成元素类型数组
        Value extends readonly unknown[]
        ? LeanizeField<Value[number], Item>[]
        : Value
      : true extends IsCombinatorArrayToken<Token>
        ? Value extends readonly unknown[]
          ? LeanizeField<Value[number], ArrayLikeTokenItem<Token>>[]
          : Value
        : Token extends ObjectField<any, infer Props, any, any>
          ? LeanizeObject<Value, Props>
          : Token extends AnyOfField<any, infer Members, any>
            ? LeanizeUnion<Members>
            : Token extends MapField<any, any, any>
              ? Value
              : Value;

type MembersSomeHaveDefault<Members> = Members extends readonly [
  infer Head,
  ...infer Tail,
]
  ? true extends MongooseField.HasDefault<Head>
    ? true
    : MembersSomeHaveDefault<Tail>
  : false;

type AnyOfDefaultMayMiss<Token> =
  Token extends AnyOfField<any, infer Members, any>
    ? MembersSomeHaveDefault<Members>
    : false;

type LeanizeMayMiss<Token> =
  true extends MongooseField.HasDefault<Token>
    ? true
    : true extends MongooseField.HasNull<Token>
      ? true
      : true extends IsArrayLikeToken<Token>
        ? true
        : true extends AnyOfDefaultMayMiss<Token>
          ? true
          : false;

type LeanizeField<Value, Token> =
  true extends LeanizeMayMiss<Token>
    ? LeanizeNested<Exclude<Value, undefined>, Token> | undefined
    : LeanizeNested<Value, Token>;

type LeanizeObject<Value, Schema> = Value extends object
  ? {
      [
        K in keyof Value as K extends keyof Schema
          ? true extends LeanizeMayMiss<Schema[K]>
            ? never
            : K
          : K
      ]: K extends keyof Schema ? LeanizeField<Value[K], Schema[K]> : Value[K];
    } & {
      [
        K in keyof Value as K extends keyof Schema
          ? true extends LeanizeMayMiss<Schema[K]>
            ? K
            : never
          : never
      ]?: K extends keyof Schema ? LeanizeField<Value[K], Schema[K]> : Value[K];
    }
  : Value;

type LeanRuntimeTuple<
  T extends readonly unknown[],
  Depth extends number = 8,
> = T extends readonly [infer Head, ...infer Tail]
  ? [LeanRuntimeValue<Head, Depth>, ...LeanRuntimeTuple<Tail, Depth>]
  : [];

type LeanRuntimePrev = [never, 0, 1, 2, 3, 4, 5, 6, 7];

type LeanHasRuntimeShape<T, Depth extends number = 8> = Depth extends 0
  ? false
  : T extends Buffer
    ? true
    : T extends bigint
      ? true
      : T extends Map<string, unknown>
        ? true
        : T extends readonly (infer Item)[]
          ? LeanHasRuntimeShape<Item, LeanRuntimePrev[Depth]>
          : T extends Date | mongo.ObjectId | mongo.Decimal128 | mongo.UUID | mongo.Binary
            ? false
            : T extends object
              ? true extends LeanHasRuntimeShape<T[keyof T], LeanRuntimePrev[Depth]>
                ? true
                : false
              : false;

/**
 * lean 结果按 mongoose / 驱动约定：
 * Map 收成普通对象，Buffer 收成 Binary，BigInt 在安全整数内是 number，否则是 Long。
 */
type LeanRuntimeValue<T, Depth extends number = 8> = Depth extends 0
  ? T
  : T extends Buffer
    ? mongo.Binary
    : T extends mongo.Binary
      ? T
      : T extends bigint
        ? number | mongo.Long
        : T extends Map<string, infer Value>
          ? { [key: string]: LeanRuntimeValue<Value, LeanRuntimePrev[Depth]> }
          : T extends readonly [unknown, ...unknown[]]
            ? LeanRuntimeTuple<T, LeanRuntimePrev[Depth]>
            : T extends readonly (infer Item)[]
              ? LeanRuntimeValue<Item, LeanRuntimePrev[Depth]>[]
              : T extends Date | mongo.ObjectId | mongo.Decimal128 | mongo.UUID
                ? T
                : T extends object
                  ? { [K in keyof T]: LeanRuntimeValue<T[K], LeanRuntimePrev[Depth]> }
                  : T;

type LeanizeDoc<Value, Schema> = LeanizeObject<Value, Schema>;

/** lean 查询不 hydrate，也不会补 schema default；带 default / nullable / 数组的字段在结果里可能缺失。 */
export type LeanizeOutput<Value, Schema> =
  true extends LeanHasRuntimeShape<LeanizeDoc<Value, Schema>>
    ? LeanRuntimeValue<LeanizeDoc<Value, Schema>>
    : LeanizeDoc<Value, Schema>;

type IsDocumentArrayToken<Token> = Token extends
  ArrayField<any, any, any> | TupleField<any, any, any, any, any>
  ? IsDocumentArrayItem<ArrayLikeTokenItem<Token>>
  : false;

type DefaultsOffMayMiss<Token> =
  true extends MongooseField.HasDefault<Token>
    ? true
    : true extends MongooseField.HasNull<Token>
      ? true
      : true extends IsCombinatorArrayToken<Token>
        ? true
        : true extends IsDocumentArrayToken<Token>
          ? false
          : true extends IsArrayLikeToken<Token>
            ? true
            : Token extends AnyOfField<any, any, any>
              ? true
              : false;

type DefaultsOffField<Value, Token> =
  true extends DefaultsOffMayMiss<Token>
    ? DefaultsOffNested<Exclude<Value, undefined>, Token> | undefined
    : DefaultsOffNested<Value, Token>;

type DefaultsOffNested<Value, Token> =
  Token extends TupleField<any, any, infer Items, infer Rest, any>
    ? LeanizeTuple<Value, Items, Rest>
    : Token extends ArrayField<any, infer Item, any>
      ? DefaultsOffField<Value extends readonly (infer Elem)[] ? Elem : never, Item>[]
      : true extends IsCombinatorArrayToken<Token>
        ? DefaultsOffField<
            Value extends readonly (infer Elem)[] ? Elem : never,
            ArrayLikeTokenItem<Token>
          >[]
        : Token extends ObjectField<any, infer Props, any, any>
          ? DefaultsOffObject<Value, Props>
          : Token extends AnyOfField<any, infer Members, any>
            ? LeanizeUnion<Members>
            : LeanizeNested<Value, Token>;

type DefaultsOffObject<Value, Schema> = Value extends object
  ? {
      [
        K in keyof Value as K extends keyof Schema
          ? true extends DefaultsOffMayMiss<Schema[K]>
            ? never
            : K
          : K
      ]: K extends keyof Schema ? DefaultsOffField<Value[K], Schema[K]> : Value[K];
    } & {
      [
        K in keyof Value as K extends keyof Schema
          ? true extends DefaultsOffMayMiss<Schema[K]>
            ? K
            : never
          : never
      ]?: K extends keyof Schema ? DefaultsOffField<Value[K], Schema[K]> : Value[K];
    }
  : Value;

/** hydrate 且 `defaults: false`：不补 default / nullable / 普通数组，子文档数组仍是 `[]`。 */
export type DefaultsOffOutput<Value, Schema> = DefaultsOffObject<Value, Schema>;

type HydrateDefaultsOffArray<Token> =
  true extends IsArrayLikeToken<Token>
    ? HydrateDefaultsOffValue<
        InferFieldOutput<ArrayLikeTokenItem<Token>>,
        ArrayLikeTokenItem<Token>
      >[]
    : never;

type HydrateDefaultsOffMissing<Token> = Token extends AnyField
  ? InferFieldOutput<Token>
  : unknown;

type HydrateDefaultsOffTupleItemToken<
  Items,
  Rest,
  Index extends PropertyKey,
> = Items extends readonly unknown[]
  ? Index extends keyof Items
    ? Items[Index]
    : Rest
  : Rest;

type HydrateDefaultsOffCombinator<Value, Token, Members> =
  Members extends readonly unknown[]
    ? true extends IsUnionCombinatorObjectToken<Token>
      ? Value extends object
        ? HydrateDefaultsOffOutput<Value, CombinatorObjectProps<Members>>
        : Value
      : Value
    : Value;

type HydrateDefaultsOffValue<Value, Token> =
  Token extends ArrayField<any, infer Item, any>
    ? Value extends readonly (infer Elem)[]
      ? HydrateDefaultsOffValue<Elem, Item>[]
      : Value
    : true extends IsCombinatorArrayToken<Token>
      ? Value extends readonly (infer Elem)[]
        ? HydrateDefaultsOffValue<Elem, ArrayLikeTokenItem<Token>>[]
        : Value
      : Token extends TupleField<any, any, infer Items, infer Rest, any>
        ? Value extends readonly unknown[]
          ? {
              [I in keyof Value]: HydrateDefaultsOffValue<
                Value[I],
                HydrateDefaultsOffTupleItemToken<Items, Rest, I>
              >;
            }
          : Value
        : Token extends ObjectField<any, infer Props, any, any>
          ? Value extends object
            ? HydrateDefaultsOffOutput<Value, Props>
            : Value
          : Token extends AnyOfField<any, infer Members, any>
            ? HydrateDefaultsOffCombinator<Value, Token, Members>
            : Value;

/**
 * hydrate `defaults: false` 的已传入字段。
 * 顶层保持 cast 结果；嵌套对象 / 子文档数组仍不补 default。
 */
export type HydrateDefaultsOffOutput<Value, Schema> = Value extends object
  ? {
      [K in keyof Value]: K extends keyof Schema
        ? HydrateDefaultsOffValue<Value[K], Schema[K]>
        : Value[K];
    } & {
      [
        K in keyof Schema as K extends keyof Value
          ? never
          : true extends IsDocumentArrayToken<Schema[K]>
            ? K
            : never
      ]: HydrateDefaultsOffArray<Schema[K]>;
    } & {
      [
        K in keyof Schema as K extends keyof Value
          ? never
          : true extends IsDocumentArrayToken<Schema[K]>
            ? never
            : K
      ]?: K extends keyof Schema
        ? HydrateDefaultsOffMissing<Schema[K]> | undefined
        : never;
    }
  : Value;

type PrettifyLeaf =
  | string
  | number
  | boolean
  | bigint
  | symbol
  | null
  | undefined
  | Date
  | Buffer
  | mongo.ObjectId
  | mongo.Decimal128
  | mongo.UUID
  | ((...args: any[]) => unknown);

/**
 * 递归展开交叉与映射类型，让 hover 直接显示字段，并去掉 `const` 泛型带来的 `readonly`。
 */
export type PrettifyValue<T> = 0 extends 1 & T
  ? T
  : T extends Validator<infer _>
    ? T
    : T extends ValidatorSchema<any>
      ? T
      : T extends Validator.TObject | Validator.TOptional | Validator.TDefault
        ? T
        : T extends PrettifyLeaf
          ? T
          : T extends Map<infer K, infer V>
            ? Map<K, PrettifyValue<V>>
            : T extends readonly unknown[]
              ? { -readonly [I in keyof T]: PrettifyValue<T[I]> }
              : T extends object
                ? { -readonly [K in keyof T]: PrettifyValue<T[K]> } & {}
                : T;

type SchemasOf<M extends AnyModel> = M extends {
  readonly [mongooseModelBrand]: { schemas: infer T };
}
  ? T extends Record<string, unknown>
    ? T
    : never
  : never;

/** 顶层直接用映射类型，泛型 `M` 未确定时仍可展开。 */
export type ModelInput<M extends AnyModel> = {
  -readonly [K in keyof InferFieldInputTable<SchemasOf<M>>]: PrettifyValue<
    InferFieldInputTable<SchemasOf<M>>[K]
  >;
} & {};

/** 未展开的 `ModelOutput`，供内部推导使用。 */
export type ModelOutputRaw<M extends AnyModel> = M extends {
  readonly [mongooseModelBrand]: { raw: infer R };
}
  ? '_id' extends keyof R
    ? R
    : { _id: mongo.ObjectId } & R
  : never;

export type ModelOutput<M extends AnyModel> = PrettifyValue<ModelOutputRaw<M>>;

export type TimestampSetting<Time extends SchemaOptions['timestamps']> =
  undefined extends Time
    ? {}
    : Time extends false
      ? {}
      : Time extends true
        ? DefaultTimestamp
        : TimestampCreatedAt<Time> & TimestampUpdatedAt<Time>;

type TimestampCreatedAt<Time> = Time extends { createdAt: true }
  ? { createdAt: Date }
  : Time extends { createdAt: false }
    ? {}
    : Time extends { createdAt: infer Name extends string }
      ? { [K in Name]: Date }
      : { createdAt: Date };

type TimestampUpdatedAt<Time> = Time extends { updatedAt: true }
  ? { updatedAt: Date }
  : Time extends { updatedAt: false }
    ? {}
    : Time extends { updatedAt: infer Name extends string }
      ? { [K in Name]: Date }
      : { updatedAt: Date };

export interface DefaultTimestamp {
  createdAt: Date;
  updatedAt: Date;
}

export type { InferFieldOutputTable };
