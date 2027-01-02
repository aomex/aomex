import type {
  AnyField,
  AnyOfField,
  ArrayField,
  MongooseField,
  ObjectField,
  TupleField,
} from '../field/field';
import type { Buffer } from 'node:buffer';
import type { mongo } from 'mongoose';
import type { InferFieldInput, InferFieldInputTable } from '../field/types';
import type {
  HydrateDefaultsOffOutput,
  IsCombinatorArrayToken,
  IsUnionCombinatorObjectToken,
} from '../type-d';
import type { DeepReadonlyArray, DocumentPath, QueryDocument, UpdatePath } from './paths';
import type { CheckExpr } from './filter';
import type { CheckProjection } from './projection';
import type {
  MongoosePipelineUpdate,
  MongooseSetValue,
  MongooseUpdateOperators,
} from './update';

type CreateRest<T extends readonly unknown[]> = T extends readonly []
  ? []
  : T extends readonly [infer Head, ...infer Tail]
    ? [CastCreate<Head>, ...CreateRest<Tail>]
    : T extends readonly (infer Item)[]
      ? CastCreate<Item>[]
      : [];

/** mongoose 写入时可被 cast 的值：hex / 日期字符串 / 数字时间戳等。 */
type CastCreate<T> = T extends null | undefined
  ? T
  : NonNullable<T> extends mongo.ObjectId
    ? mongo.ObjectId | string | Extract<T, null>
    : NonNullable<T> extends mongo.Decimal128
      ? mongo.Decimal128 | string | number | Extract<T, null>
      : NonNullable<T> extends Date
        ? Date | string | number | Extract<T, null>
        : NonNullable<T> extends Buffer | mongo.Binary
          ? Buffer | mongo.Binary | string | Extract<T, null>
          : NonNullable<T> extends mongo.UUID
            ? mongo.UUID | string | Extract<T, null>
            : NonNullable<T> extends ReadonlyMap<string, infer Value>
              ? CastCreateMap<T, Value>
              : T extends readonly [unknown, ...unknown[]]
                ? CreateRest<T> | DeepReadonlyArray<CreateRest<T>>
                : T extends readonly (infer Item)[]
                  ? CastCreate<Item>[] | DeepReadonlyArray<CastCreate<Item>[]>
                  : T extends object
                    ? { [K in keyof T]: CastCreate<T[K]> }
                    : T;

type CastCreateMap<T, Value> =
  | Map<string, CastCreate<Value>>
  | { [key: string]: CastCreate<Value> }
  | Extract<T, null | undefined>;

type CreateValue<T> = [T] extends [never]
  ? { [key: string]: unknown }
  : T extends readonly unknown[]
    ? CastCreate<T>
    : NonNullable<T> extends
          Date | Buffer | mongo.Binary | mongo.ObjectId | mongo.Decimal128 | mongo.UUID
      ? CastCreate<T>
      : NonNullable<T> extends ReadonlyMap<string, infer Value>
        ? CastCreateMap<T, Value>
        : T extends object
          ? { [K in keyof T]: CreateValue<T[K]> }
          : CastCreate<T>;

type CreateFields<Schemas extends Record<string, unknown>> = {
  [K in keyof InferFieldInputTable<Schemas>]: CreateValue<
    InferFieldInputTable<Schemas>[K]
  >;
};

type CreateId<Raw, Schemas extends Record<string, unknown>> = '_id' extends keyof Schemas
  ? unknown
  : {
      _id?: Raw extends { _id: infer Id } ? CastCreate<Id> : mongo.ObjectId | string;
    };

type TimestampKeys<Raw, Schemas extends Record<string, unknown>> = {
  [K in keyof Raw]: K extends keyof Schemas
    ? never
    : K extends '_id'
      ? never
      : Raw[K] extends Date
        ? K
        : never;
}[keyof Raw];

type CreateTimestamps<Raw, Schemas extends Record<string, unknown>> = {
  [K in TimestampKeys<Raw, Schemas>]?: Date | string | number;
};

/**
 * `create` / `insertMany` / `insertOne` 的写入形状。
 * 必填字段必须出现；可选、可空、带默认值的字段可以省略。
 * `_id` 与 timestamps 可省略，由 mongoose 补上。
 * `ObjectId` / `Decimal128` / `Date` / `Buffer` 允许 mongoose 能 cast 的字符串或数字。
 */
export type MongooseCreate<
  Raw,
  Schemas extends Record<string, unknown>,
> = CreateFields<Schemas> & CreateId<Raw, Schemas> & CreateTimestamps<Raw, Schemas>;

/** `insertMany` 既接受单文档，也接受文档数组。 */
export type MongooseInsertManyArg<Raw, Schemas extends Record<string, unknown>> =
  MongooseCreate<Raw, Schemas> | readonly MongooseCreate<Raw, Schemas>[];

/**
 * `hydrate` / `castObject` / `validate` 的入参。
 * 字段可以缺，但未知键和错误类型仍会报错。
 * `ObjectId` / `Decimal128` / `Date` / `Buffer` 允许 mongoose 能 cast 的写法。
 */
export type MongoosePartialWrite<Raw, Schemas extends Record<string, unknown>> = {
  [K in keyof MongooseCreate<Raw, Schemas>]?: MongooseCreate<Raw, Schemas>[K];
};

type CastLeaf<T> =
  NonNullable<T> extends
    | Date
    | Buffer
    | mongo.Binary
    | mongo.ObjectId
    | mongo.Decimal128
    | mongo.UUID
    | ReadonlyMap<string, unknown>
    ? true
    : false;

type CastOutputValue<DocVal, InputVal> =
  true extends CastLeaf<DocVal>
    ? DocVal
    : DocVal extends readonly (infer DocItem)[]
      ? InputVal extends readonly (infer InputItem)[]
        ? CastOutputValue<DocItem, InputItem>[]
        : DocVal
      : DocVal extends object
        ? InputVal extends object
          ? MongooseCastObjectResult<DocVal, InputVal>
          : DocVal
        : DocVal;

type RequiredCastKey<T, K extends keyof T> = undefined extends T[K]
  ? never
  : null extends T[K]
    ? never
    : K;

type OptionalCastKey<T, K extends keyof T> = K extends RequiredCastKey<T, K> ? never : K;

/**
 * `castObject` / `validate` 的返回值。
 * 只保留入参里出现且非 null 的字段，并把值收成读出类型；不补 default，也不补 `_id`。
 */
export type MongooseCastObjectResult<Doc, T> = {
  [
    K in keyof T as K extends keyof Doc ? RequiredCastKey<T, K> : never
  ]: K extends keyof Doc ? CastOutputValue<Exclude<Doc[K], undefined>, T[K]> : never;
} & {
  [
    K in keyof T as K extends keyof Doc ? OptionalCastKey<T, K> : never
  ]?: K extends keyof Doc ? CastOutputValue<Exclude<Doc[K], undefined>, T[K]> : never;
};

/**
 * `castObject(..., { ignoreCastErrors: true })` 的返回值。
 * cast 失败的路径会被跳过；嵌套对象任一字段失败时整段省略。
 */
export type MongooseCastObjectIgnoreErrorsResult<Doc, T> = {
  [K in keyof MongooseCastObjectResult<Doc, T>]?: MongooseCastObjectResult<Doc, T>[K];
};

type ApplyDefaultsDocValue<Doc, K extends PropertyKey> = K extends keyof Doc
  ? Exclude<Doc[K], undefined>
  : never;

type ApplyDefaultsToken<Token> =
  Token extends ApplyDefaultsMaybeMissing<infer Inner> ? Inner : Token;

type ApplyDefaultsMemberProps<Token> =
  ApplyDefaultsToken<Token> extends infer Inner
    ? Inner extends ObjectField<any, infer Props, any, any>
      ? Props extends object
        ? Props
        : never
      : Inner extends ObjectField<any, infer Props, any, any>
        ? Props
        : never
    : never;

type ApplyDefaultsMembersObjectLike<Members> = Members extends readonly [
  infer Head,
  ...infer Tail,
]
  ? [ApplyDefaultsMemberProps<Head>] extends [never]
    ? false
    : ApplyDefaultsMembersObjectLike<Tail>
  : true;

type ApplyDefaultsCombinatorObject<Token> =
  ApplyDefaultsToken<Token> extends infer Inner
    ? true extends IsUnionCombinatorObjectToken<Inner>
      ? true
      : false
    : false;

type TupleRestItem<Rest> = [Rest] extends [undefined] ? never : Rest;

type ApplyDefaultsArrayMemberItem<Token> =
  Token extends ArrayField<any, infer Item, any>
    ? Item
    : Token extends TupleField<any, any, infer Items, infer Rest, any>
      ? | (Items extends readonly (infer TupleItem)[] ? TupleItem : never)
        | TupleRestItem<Rest>
      : never;

type ApplyDefaultsCombinatorArray<Token> =
  ApplyDefaultsToken<Token> extends infer Inner
    ? true extends IsCombinatorArrayToken<Inner>
      ? true
      : false
    : false;

type ApplyDefaultsArrayLike<Token> = Token extends
  ArrayField<any, any, any> | TupleField<any, any, any, any, any>
  ? true
  : false;

type ApplyDefaultsObjectLike<Token> =
  ApplyDefaultsToken<Token> extends infer Inner
    ? Inner extends ObjectField<any, infer Props, any, any>
      ? Props extends object
        ? true
        : false
      : true extends ApplyDefaultsArrayLike<Inner>
        ? false
        : Inner extends ObjectField<any, any, any, any>
          ? true
          : true extends ApplyDefaultsCombinatorObject<Inner>
            ? true
            : Inner extends AnyField
              ? false
              : Inner extends readonly unknown[]
                ? false
                : Inner extends object
                  ? true
                  : false
    : never;

type ApplyDefaultsMemberFieldToken<Token, Key extends PropertyKey> =
  ApplyDefaultsMemberProps<Token> extends infer Props
    ? Key extends keyof Props
      ? Props[Key]
      : never
    : never;

type ApplyDefaultsUnionAllHaveDefault<
  Members,
  Key extends PropertyKey,
> = Members extends readonly [infer Head, ...infer Tail]
  ? true extends MongooseField.HasDefault<ApplyDefaultsMemberFieldToken<Head, Key>>
    ? ApplyDefaultsUnionAllHaveDefault<Tail, Key>
    : false
  : true;

type ApplyDefaultsUnionSomeHaveDefault<
  Members,
  Key extends PropertyKey,
> = Members extends readonly [infer Head, ...infer Tail]
  ? true extends MongooseField.HasDefault<ApplyDefaultsMemberFieldToken<Head, Key>>
    ? true
    : ApplyDefaultsUnionSomeHaveDefault<Tail, Key>
  : false;

/** 组合器对象键：全部成员都有 default 才按已填充处理，否则可能缺失。 */
type ApplyDefaultsMaybeMissing<Token> = { readonly maybeMissing: Token };

type ApplyDefaultsMarkUnproven<Props, Members> = {
  [K in keyof Props]: K extends PropertyKey
    ? true extends ApplyDefaultsUnionAllHaveDefault<Members, K>
      ? Props[K]
      : true extends ApplyDefaultsUnionSomeHaveDefault<Members, K>
        ? ApplyDefaultsMaybeMissing<Props[K]>
        : Props[K]
    : Props[K];
};

type ApplyDefaultsTupleMembers<Items, Rest> = Items extends readonly unknown[]
  ? Rest extends AnyField
    ? [...Items, Rest]
    : Items
  : [];

type ApplyDefaultsUnionObjectProps<Members extends readonly unknown[]> =
  UnionToIntersection<
    {
      [I in keyof Members]: ApplyDefaultsMemberProps<Members[I]> extends never
        ? {}
        : ApplyDefaultsMemberProps<Members[I]>;
    }[number]
  >;

type ApplyDefaultsProps<Token> =
  ApplyDefaultsToken<Token> extends infer Inner
    ? Inner extends ObjectField<any, infer Props, any, any>
      ? Props extends object
        ? Props
        : {}
      : Inner extends ObjectField<any, infer Props, any, any>
        ? Props
        : Inner extends AnyOfField<any, infer Members, any>
          ? Members extends readonly unknown[]
            ? ApplyDefaultsMarkUnproven<ApplyDefaultsUnionObjectProps<Members>, Members>
            : {}
          : Inner extends AnyField
            ? {}
            : Inner extends object
              ? Inner
              : {}
    : {};

type ApplyDefaultsCombinatorArrayItems<Members> = Members extends readonly unknown[]
  ? {
      [I in keyof Members]: ApplyDefaultsArrayMemberItem<Members[I]>;
    }
  : [];

type ApplyDefaultsArrayTokenItem<Token> =
  ApplyDefaultsToken<Token> extends infer Inner
    ? Inner extends ArrayField<any, infer Item, any>
      ? Item
      : Inner extends TupleField<any, any, infer Items, infer Rest, any>
        ? ApplyDefaultsTupleMembers<Items, Rest> extends infer Members
          ? Members extends readonly unknown[]
            ? true extends ApplyDefaultsMembersObjectLike<Members>
              ? ApplyDefaultsMarkUnproven<ApplyDefaultsUnionObjectProps<Members>, Members>
              : | (Items extends readonly (infer TupleItem)[] ? TupleItem : never)
                | TupleRestItem<Rest>
            : never
          : never
        : Inner extends AnyOfField<any, infer Members, any>
          ? ApplyDefaultsCombinatorArrayItems<Members> extends infer Items
            ? Items extends readonly unknown[]
              ? true extends ApplyDefaultsMembersObjectLike<Items>
                ? ApplyDefaultsMarkUnproven<ApplyDefaultsUnionObjectProps<Items>, Items>
                : Items[number]
              : never
            : never
          : never
    : never;

type ApplyDefaultsMissing<DocVal, Token> =
  Token extends ApplyDefaultsMaybeMissing<unknown>
    ? Exclude<DocVal, undefined> | undefined
    : ApplyDefaultsToken<Token> extends infer Inner
      ? true extends ApplyDefaultsArrayLike<Inner>
        ? true extends MongooseField.HasNull<Inner>
          ? null
          : ApplyDefaultsArrayItem<
              DocVal extends readonly (infer DocItem)[] ? DocItem : never,
              ApplyDefaultsArrayTokenItem<Inner>,
              never
            >[]
        : true extends ApplyDefaultsObjectLike<Inner>
          ? never
          : true extends MongooseField.HasDefault<Inner>
            ? Exclude<DocVal, undefined>
            : true extends MongooseField.HasNull<Inner>
              ? Exclude<DocVal, undefined>
              : never
      : never;

type ApplyDefaultsPresent<DocVal, Token, InputVal> = undefined extends InputVal
  ? | ApplyDefaultsMissing<DocVal, Token>
    | ApplyDefaultsPresentDefined<DocVal, Token, Exclude<InputVal, undefined>>
  : ApplyDefaultsPresentDefined<DocVal, Token, InputVal>;

type ApplyDefaultsPresentDefined<DocVal, Token, InputVal> =
  ApplyDefaultsToken<Token> extends infer Inner
    ? true extends ApplyDefaultsArrayLike<Inner>
      ? InputVal extends readonly (infer InputItem)[]
        ? ApplyDefaultsPresent<
            DocVal extends readonly (infer DocItem)[] ? DocItem : never,
            ApplyDefaultsArrayTokenItem<Inner>,
            InputItem
          >[]
        : InputVal
      : true extends ApplyDefaultsObjectLike<Token>
        ? InputVal extends object
          ? MongooseApplyDefaultsResult<
              DocVal,
              ApplyDefaultsProps<Token>,
              InputVal,
              false
            >
          : InputVal
        : InputVal
    : InputVal;

type ApplyDefaultsArrayItem<DocVal, Token, InputVal> = [InputVal] extends [never]
  ? ApplyDefaultsMissing<DocVal, Token> extends never
    ? ApplyDefaultsPresentDefined<DocVal, Token, DocVal>
    : ApplyDefaultsMissing<DocVal, Token>
  : ApplyDefaultsPresent<DocVal, Token, InputVal>;

type ApplyDefaultsId<
  Doc,
  Schemas,
  T,
  Top extends boolean,
  GenerateId extends boolean,
> = Top extends false
  ? unknown
  : GenerateId extends false
    ? unknown
    : '_id' extends keyof T
      ? unknown
      : '_id' extends keyof Schemas
        ? unknown
        : { _id: Doc extends { _id: infer Id } ? Id : mongo.ObjectId };

/**
 * `applyDefaults` 的返回值。
 * 会补 schema default、nullable 的 `null`、缺省空数组和顶层内置 `_id`；已有字段保持入参类型，不做 cast。
 * 没有 default 的必填字段、缺省嵌套对象和 Mixed 如果没传，结果里仍然没有。
 * 自定义 `_id` 与嵌套 Schema（`_id: false`）不会自动生成 `_id`。
 */
export type MongooseApplyDefaultsResult<
  Doc,
  Schemas,
  T,
  Top extends boolean = true,
  GenerateId extends boolean = true,
> = {
  [K in keyof T]: K extends keyof Schemas
    ? undefined extends T[K]
      ? ApplyDefaultsPresent<ApplyDefaultsDocValue<Doc, K>, Schemas[K], T[K]>
      : ApplyDefaultsPresentDefined<ApplyDefaultsDocValue<Doc, K>, Schemas[K], T[K]>
    : T[K];
} & {
  [
    K in keyof Schemas as K extends keyof T
      ? never
      : ApplyDefaultsMissing<ApplyDefaultsDocValue<Doc, K>, Schemas[K]> extends never
        ? never
        : K
  ]: ApplyDefaultsMissing<ApplyDefaultsDocValue<Doc, K>, Schemas[K]>;
} & ApplyDefaultsId<Doc, Schemas, T, Top, GenerateId>;

type CastInitValue<DocVal, InputVal> =
  CastOutputValue<DocVal, InputVal> | (undefined extends InputVal ? undefined : never);

type CastInitResult<Doc, T> = {
  [K in keyof T]: K extends keyof Doc
    ? CastInitValue<Exclude<Doc[K], undefined>, T[K]>
    : T[K];
};

/**
 * `new Model()` / `hydrate()` 的文档字段。
 * 构造和 `$init` 会 cast，并补 default；hydrate 不生成 `_id`。
 */
export type MongooseInitResult<
  Doc,
  Schemas,
  T,
  GenerateId extends boolean = true,
> = CastInitResult<Doc, MongooseApplyDefaultsResult<Doc, Schemas, T, true, GenerateId>>;

type IsHydrateDocumentArrayToken<Token> =
  true extends ApplyDefaultsArrayLike<Token>
    ? ApplyDefaultsArrayTokenItem<Token> extends infer Item
      ? Item extends ObjectField<any, infer Props, any, any>
        ? Props extends object
          ? true
          : false
        : Item extends ObjectField<any, any, any, any>
          ? true
          : Item extends AnyField
            ? false
            : Item extends readonly unknown[]
              ? false
              : Item extends object
                ? true
                : false
      : false
    : false;

type HydrateMissingDocumentArrays<Doc, Schemas, T> = {
  [
    K in keyof Schemas as K extends keyof T
      ? never
      : true extends IsHydrateDocumentArrayToken<Schemas[K]>
        ? K
        : never
  ]: K extends keyof Doc ? Exclude<Doc[K], undefined> : never;
};

/**
 * `hydrate()` 且 `defaults: false`：仍 cast 入参，不补 default / nullable / 普通数组。
 * 未传入的子文档数组仍是 `[]`；hydrate 不生成 `_id`。
 */
export type MongooseHydrateDefaultsOffResult<Doc, Schemas, T> = HydrateDefaultsOffOutput<
  CastInitResult<Doc, T> & HydrateMissingDocumentArrays<Doc, Schemas, T>,
  Schemas
>;

type ApplyTimestampCreatedAt<Time> = Time extends false | true
  ? { createdAt: Date }
  : Time extends { createdAt: true }
    ? { createdAt: Date }
    : Time extends { createdAt: false }
      ? {}
      : Time extends { createdAt: infer Name extends string }
        ? { [K in Name]: Date }
        : Time extends object
          ? { createdAt: Date }
          : {};

type ApplyTimestampUpdatedAt<Time> = Time extends false | true
  ? { updatedAt: Date }
  : Time extends { updatedAt: true }
    ? { updatedAt: Date }
    : Time extends { updatedAt: false }
      ? {}
      : Time extends { updatedAt: infer Name extends string }
        ? { [K in Name]: Date }
        : Time extends object
          ? { updatedAt: Date }
          : {};

type ApplyTimestampIsUpdate<Opts> = 'isUpdate' extends keyof Opts
  ? Opts['isUpdate'] extends infer Flag
    ? Flag extends unknown
      ? [Flag] extends [true]
        ? true
        : [Flag] extends [false | undefined]
          ? false
          : boolean
      : never
    : never
  : false;

type ApplyTimestampPatch<Time, Opts> = undefined extends Time
  ? {}
  : ApplyTimestampIsUpdate<Opts> extends infer Flag
    ? Flag extends unknown
      ? [Flag] extends [true]
        ? ApplyTimestampUpdatedAt<Time>
        : [Flag] extends [false]
          ? ApplyTimestampCreatedAt<Time> & ApplyTimestampUpdatedAt<Time>
          : | ApplyTimestampUpdatedAt<Time>
            | (ApplyTimestampCreatedAt<Time> & ApplyTimestampUpdatedAt<Time>)
      : never
    : never;

type ApplyTimestampNestedPatch<Opts> =
  ApplyTimestampIsUpdate<Opts> extends infer Flag
    ? Flag extends unknown
      ? [Flag] extends [true]
        ? { updatedAt: Date }
        : [Flag] extends [false]
          ? { createdAt: Date; updatedAt: Date }
          : { updatedAt: Date } | { createdAt: Date; updatedAt: Date }
      : never
    : never;

type ApplyTimestampNestedValue<Token, Value, Patch> =
  true extends ApplyDefaultsArrayLike<Token>
    ? Value extends readonly (infer Elem)[]
      ? ApplyTimestampNestedValue<ApplyDefaultsArrayTokenItem<Token>, Elem, Patch>[]
      : Value
    : true extends ApplyDefaultsObjectLike<Token>
      ? Value extends object
        ? ApplyTimestampNestedObject<ApplyDefaultsProps<Token>, Value, Patch, Patch>
        : Value
      : Value;

type ApplyTimestampNestedObject<Schemas, T, Patch, NestedPatch> = {
  [K in keyof T]: K extends keyof Schemas
    ? ApplyTimestampNestedValue<Schemas[K], T[K], NestedPatch>
    : T[K];
} & Patch;

/**
 * `applyTimestamps` 的返回值。
 * `timestamps: false` 时 mongoose 仍会写入 `createdAt` / `updatedAt`；`isUpdate: true` 时只写 updatedAt。
 * 嵌套 Schema 固定 `timestamps: false`，因此嵌套对象始终写入默认的 `createdAt` / `updatedAt`，不跟随父模型的自定义字段名。
 * Mixed 不会写入时间字段。
 */
export type MongooseApplyTimestampsResult<
  T,
  Time,
  Opts,
  Schemas = Record<string, never>,
> = ApplyTimestampNestedObject<
  Schemas,
  T,
  ApplyTimestampPatch<Time, Opts>,
  ApplyTimestampNestedPatch<Opts>
>;

type IsUndefined<T> = [T] extends [undefined] ? true : false;

type ExtraWriteValue<Additional> = CreateValue<InferFieldInput<Additional>>;

/** 宽对象只核对声明字段；动态键的精确类型留给字面量检查。 */
type CheckDeclaredProps<Props, Value> = Props extends object
  ? false extends {
      [K in keyof Props]: K extends keyof Value
        ? CheckAdditionalValue<Props[K], Value[K]> extends never
          ? false
          : true
        : true;
    }[keyof Props]
    ? never
    : Value
  : Value;

type CheckAdditionalObject<Props, Additional, Value> = Value extends object
  ? string extends keyof Value
    ? CheckDeclaredProps<Props, Value>
    : {
        [K in keyof Value]: Props extends object
          ? K extends keyof Props
            ? CheckAdditionalValue<Props[K], Value[K]>
            : true extends IsUndefined<Additional>
              ? Value[K]
              : Value[K] extends ExtraWriteValue<Additional>
                ? CheckAdditionalValue<Additional, Value[K]>
                : never
          : true extends IsUndefined<Additional>
            ? Value[K]
            : Value[K] extends ExtraWriteValue<Additional>
              ? CheckAdditionalValue<Additional, Value[K]>
              : never;
      }
  : never;

type CheckAdditionalTuple<Items, Rest, Value> = Value extends readonly unknown[]
  ? {
      [I in keyof Value]: Items extends readonly unknown[]
        ? I extends keyof Items
          ? CheckAdditionalValue<Items[I], Value[I]>
          : true extends IsUndefined<Rest>
            ? Value[I]
            : CheckAdditionalValue<Rest, Value[I]>
        : Value[I];
    }
  : Value;

type CheckAdditionalFilterTuple<Items, Rest, Value> = Value extends readonly unknown[]
  ? {
      [I in keyof Value]: Items extends readonly unknown[]
        ? I extends keyof Items
          ? CheckAdditionalFilterToken<Items[I], Value[I]>
          : true extends IsUndefined<Rest>
            ? Value[I]
            : CheckAdditionalFilterToken<Rest, Value[I]>
        : Value[I];
    }
  : Value;

type CheckAdditionalFilterAnyOf<Members, Value> = Members extends readonly [
  infer Head,
  ...infer Tail,
]
  ? CheckAdditionalFilterToken<Head, Value> | CheckAdditionalFilterAnyOf<Tail, Value>
  : never;

type UnionToIntersection<U> = (U extends unknown ? (arg: U) => void : never) extends (
  arg: infer I,
) => void
  ? I
  : never;

type CheckAdditionalAnyOf<Members, Value> = Members extends readonly [
  infer Head,
  ...infer Tail,
]
  ? CheckAdditionalValue<Head, Value> | CheckAdditionalAnyOf<Tail, Value>
  : never;

type CheckAdditionalValue<Token, Value> = Value extends null | undefined
  ? Value
  : Token extends ObjectField<any, infer Props, infer Additional, any>
    ? CheckAdditionalObject<Props, Additional, Value>
    : Token extends ArrayField<any, infer Item, any>
      ? Value extends readonly (infer Elem)[]
        ? readonly CheckAdditionalValue<Item, Elem>[]
        : never
      : Token extends TupleField<any, any, infer Items, infer Rest, any>
        ? CheckAdditionalTuple<Items, Rest, Value>
        : Token extends AnyOfField<any, infer Members, any>
          ? true extends IsUndefined<Members>
            ? Value
            : CheckAdditionalAnyOf<Members, Value>
          : Token extends ObjectField<any, infer R, any, any>
            ? CheckAdditionalDoc<R, Value>
            : Token extends AnyField
              ? Value extends ExtraWriteValue<Token>
                ? Value
                : never
              : Token extends object
                ? CheckAdditionalDoc<Token, Value>
                : Value;

/**
 * 按字段 token 收紧 additional 动态键，并拒绝未知键。
 * `ModelInput` 为了让声明字段通过索引签名，会把动态键放宽；写入调用再用本类型拦住非法动态值。
 */
export type CheckAdditionalDoc<
  Schemas,
  T,
  ExtraKeys extends PropertyKey = never,
> = T extends readonly (infer Item)[]
  ? readonly CheckAdditionalDoc<Schemas, Item, ExtraKeys>[]
  : T extends object
    ? {
        [K in keyof T]: K extends keyof Schemas
          ? CheckAdditionalValue<Schemas[K], T[K]>
          : K extends ExtraKeys
            ? T[K]
            : never;
      }
    : T;

/** 写入文档：在已推断的字面量上按 additional 动态键做精确检查。 */
export type StrictWrite<Raw, Schemas extends Record<string, unknown>, T> = T &
  CheckAdditionalDoc<
    Schemas,
    T,
    Exclude<keyof MongooseCreate<Raw, Schemas>, keyof Schemas>
  >;

type CheckKnownKeys<Expected, Actual> = Actual extends readonly unknown[]
  ? [
      Exclude<Actual[number], Expected extends readonly (infer Item)[] ? Item : Expected>,
    ] extends [never]
    ? Actual
    : never
  : Actual extends object
    ? [Exclude<keyof Actual, keyof Expected>] extends [never]
      ? Actual extends Expected
        ? Actual
        : never
      : never
    : Actual extends Expected
      ? Actual
      : never;

type SchemaAtChild<Token, Key extends string> =
  Token extends ArrayField<any, infer Item, any>
    ? Key extends `${bigint}` | '$' | '$[]' | `$[${string}]`
      ? Item
      : never
    : true extends ApplyDefaultsCombinatorArray<Token>
      ? Key extends `${bigint}` | '$' | '$[]' | `$[${string}]`
        ? ArrayItemToken<Token>
        : never
      : Token extends TupleField<any, any, infer Items, infer Rest, any>
        ? Key extends `${bigint}`
          ? Items extends readonly unknown[]
            ? Key extends keyof Items
              ? Items[Key]
              : true extends IsUndefined<Rest>
                ? never
                : Rest
            : never
          : Key extends '$' | '$[]' | `$[${string}]`
            ? | (Items extends readonly unknown[] ? Items[number] : never)
              | TupleRestItem<Rest>
            : never
        : Token extends ObjectField<any, infer Props, infer Additional, any>
          ? Props extends object
            ? Key extends keyof Props
              ? Props[Key]
              : true extends IsUndefined<Additional>
                ? undefined
                : Additional
            : true extends IsUndefined<Additional>
              ? undefined
              : Additional
          : Token extends AnyOfField<any, infer Members, any>
            ? SchemaAtCombinatorUnion<Members, Key>
            : Token extends ObjectField<any, infer R, any, any>
              ? Key extends keyof R
                ? R[Key]
                : never
              : Token extends object
                ? Key extends keyof Token
                  ? Token[Key]
                  : never
                : never;

type SchemaAtCombinatorUnion<Members, Key extends string> = Members extends readonly [
  infer Head,
  ...infer Tail,
]
  ? SchemaAtChild<Head, Key> | SchemaAtCombinatorUnion<Tail, Key>
  : never;

type SchemaAtPath<Token, Path extends string> = Path extends `${infer Head}.${infer Rest}`
  ? SchemaAtChild<Token, Head> extends infer Child
    ? [Child] extends [never]
      ? never
      : Child extends undefined
        ? undefined
        : SchemaAtPath<Child, Rest>
    : never
  : SchemaAtChild<Token, Path>;

type SchemaAtRoot<
  Schemas,
  Path extends string,
> = Path extends `${infer Head}.${infer Rest}`
  ? Head extends keyof Schemas
    ? SchemaAtPath<Schemas[Head], Rest>
    : never
  : Path extends keyof Schemas
    ? Schemas[Path]
    : never;

type FilterHasOperator<Value> = Value extends object
  ? keyof Value & `$${string}` extends never
    ? false
    : true
  : false;

/** filter 等值允许 mongoose 能 cast 的写法，以及字符串字段上的正则。 */
type FilterLeafCast<T> = T extends null | undefined
  ? T
  : NonNullable<T> extends mongo.ObjectId
    ? mongo.ObjectId | string | Extract<T, null | undefined>
    : NonNullable<T> extends mongo.Decimal128
      ? mongo.Decimal128 | string | number | Extract<T, null | undefined>
      : NonNullable<T> extends Date
        ? Date | string | number | Extract<T, null | undefined>
        : NonNullable<T> extends Buffer | mongo.Binary
          ? Buffer | mongo.Binary | string | Extract<T, null | undefined>
          : NonNullable<T> extends mongo.UUID
            ? mongo.UUID | string | Extract<T, null | undefined>
            : NonNullable<T> extends ReadonlyMap<string, infer Value>
              ? | ReadonlyMap<string, Value>
                | { readonly [key: string]: FilterLeafCast<Value> }
                | Extract<T, null | undefined>
              : T extends readonly (infer Item)[]
                ? FilterLeafCast<Item> | readonly FilterLeafCast<Item>[]
                : T;

type CheckAdditionalFilterLeaf<Token, Value> = Token extends
  | ObjectField<any, any, any, any>
  | ArrayField<any, any, any>
  | TupleField<any, any, any, any, any>
  | ObjectField<any, any, any, any>
  ? never
  : Token extends AnyField
    ? Value extends FilterLeafCast<InferFieldInput<Token>>
      ? Value
      : Value extends RegExp | mongo.BSONRegExp
        ? // nullable / optional 的输入类型带 `null` / `undefined`，不能直接 `extends string`
          NonNullable<InferFieldInput<Token>> extends string
          ? Value
          : never
        : never
    : Value;

type CheckAdditionalFilterOps<Token, Value> = Value extends object
  ? {
      [K in keyof Value]: K extends '$and' | '$or' | '$nor'
        ? Value[K] extends readonly (infer Item)[]
          ? CheckAdditionalFilterToken<Token, Item>[]
          : Value[K]
        : K extends '$elemMatch'
          ? ArrayItemToken<Token> extends infer Item
            ? [Item] extends [never]
              ? Value[K]
              : CheckAdditionalFilterToken<Item, Value[K]>
            : Value[K]
          : K extends '$eq' | '$ne' | '$gt' | '$gte' | '$lt' | '$lte'
            ? CheckAdditionalFilterToken<Token, Value[K]>
            : K extends '$in' | '$nin' | '$all'
              ? Value[K] extends readonly (infer Elem)[]
                ? readonly CheckAdditionalFilterToken<Token, Elem>[]
                : Value[K]
              : K extends '$not'
                ? Value[K] extends RegExp | mongo.BSONRegExp | string
                  ? CheckAdditionalFilterToken<Token, Value[K]>
                  : Value[K] extends object
                    ? CheckAdditionalFilterOps<Token, Value[K]>
                    : CheckAdditionalFilterToken<Token, Value[K]>
                : K extends '$regex'
                  ? CheckAdditionalFilterToken<Token, Value[K]>
                  : K extends
                        | '$exists'
                        | '$type'
                        | '$size'
                        | '$options'
                        | '$mod'
                        | '$bitsAllClear'
                        | '$bitsAllSet'
                        | '$bitsAnyClear'
                        | '$bitsAnySet'
                        | '$geoIntersects'
                        | '$geoWithin'
                        | '$near'
                        | '$nearSphere'
                        | '$maxDistance'
                    ? Value[K]
                    : never;
    }
  : Value;

type CheckAdditionalFilterToken<Token, Value> =
  true extends FilterHasOperator<Value>
    ? CheckAdditionalFilterOps<Token, Value>
    : Value extends null | undefined
      ? Value
      : Value extends object
        ? [keyof Value] extends [never]
          ? Value
          : Token extends ObjectField<any, infer Props, infer Additional, any>
            ? {
                [K in keyof Value]: Props extends object
                  ? K extends keyof Props
                    ? CheckAdditionalFilterToken<Props[K], Value[K]>
                    : true extends IsUndefined<Additional>
                      ? Value[K]
                      : CheckAdditionalFilterToken<Additional, Value[K]>
                  : true extends IsUndefined<Additional>
                    ? Value[K]
                    : CheckAdditionalFilterToken<Additional, Value[K]>;
              }
            : Token extends ArrayField<any, infer Item, any>
              ? Value extends readonly (infer Elem)[]
                ? readonly CheckAdditionalFilterToken<Item, Elem>[]
                : CheckAdditionalFilterToken<Item, Value>
              : Token extends TupleField<any, any, infer Items, infer Rest, any>
                ? Value extends readonly unknown[]
                  ? CheckAdditionalFilterTuple<Items, Rest, Value>
                  : CheckAdditionalFilterToken<ArrayItemToken<Token>, Value>
                : Token extends AnyOfField<any, infer Members, any>
                  ? true extends IsUndefined<Members>
                    ? CheckAdditionalFilterLeaf<Token, Value>
                    : CheckAdditionalFilterAnyOf<Members, Value>
                  : Token extends ObjectField<any, infer R, any, any>
                    ? CheckAdditionalFilter<R, Value>
                    : Token extends AnyField
                      ? CheckAdditionalFilterLeaf<Token, Value>
                      : Token extends object
                        ? CheckAdditionalFilter<Token, Value>
                        : Value
        : Token extends ArrayField<any, infer Item, any>
          ? CheckAdditionalFilterToken<Item, Value>
          : Token extends TupleField<any, any, any, any, any>
            ? CheckAdditionalFilterToken<ArrayItemToken<Token>, Value>
            : Token extends AnyOfField<any, infer Members, any>
              ? true extends IsUndefined<Members>
                ? CheckAdditionalFilterLeaf<Token, Value>
                : CheckAdditionalFilterAnyOf<Members, Value>
              : Token extends AnyField
                ? CheckAdditionalFilterLeaf<Token, Value>
                : Value;

/** 按路径 token 检查 filter 值里的 additional / record 动态值。 */
export type CheckAdditionalFilterPath<Schemas, Path, Value> = Path extends string
  ? SchemaAtRoot<Schemas, Path> extends infer Token
    ? [Token] extends [never]
      ? Value
      : Token extends undefined
        ? Value
        : CheckAdditionalFilterToken<Token, Value>
    : Value
  : Value;

/** 按字段 token 检查 filter 里 additional / record 的等值条件。 */
export type CheckAdditionalFilter<Schemas, Filter> = Filter extends object
  ? {
      [K in keyof Filter]: K extends '$and' | '$or' | '$nor'
        ? Filter[K] extends readonly (infer Item)[]
          ? CheckAdditionalFilter<Schemas, Item>[]
          : Filter[K]
        : K extends `$${string}`
          ? Filter[K]
          : CheckAdditionalFilterPath<Schemas, K, Filter[K]>;
    }
  : Filter;

type CheckAdditionalPath<Schemas, Path, Value> = Path extends `${string}.${string}`
  ? SchemaAtRoot<Schemas, Path> extends infer Token
    ? [Token] extends [never]
      ? Value
      : Token extends undefined
        ? Value
        : Value extends ExtraWriteValue<Token>
          ? CheckAdditionalValue<Token, Value>
          : never
    : never
  : Path extends keyof Schemas
    ? CheckAdditionalValue<Schemas[Path], Value>
    : Value;

type CombinatorArrayMemberItem<Members> = Members extends readonly [
  infer Head,
  ...infer Tail,
]
  ? ApplyDefaultsArrayMemberItem<Head> | CombinatorArrayMemberItem<Tail>
  : never;

type ArrayItemToken<Token> =
  Token extends ArrayField<any, infer Item, any>
    ? Item
    : Token extends TupleField<any, any, infer Items, infer Rest, any>
      ? (Items extends readonly unknown[] ? Items[number] : never) | TupleRestItem<Rest>
      : Token extends AnyOfField<any, infer Members, any>
        ? true extends ApplyDefaultsCombinatorArray<Token>
          ? CombinatorArrayMemberItem<Members>
          : never
        : never;

type CheckArrayElementWrite<Schemas, Path, Value> = Path extends string
  ? ArrayItemToken<SchemaAtRoot<Schemas, Path>> extends infer Item
    ? [Item] extends [never]
      ? Value
      : Item extends undefined
        ? Value
        : Value extends ExtraWriteValue<Item>
          ? CheckAdditionalValue<Item, Value>
          : never
    : never
  : Value;

type CheckPushValue<Schemas, Path, Value> = Value extends { $each: infer Each }
  ? Each extends readonly (infer Elem)[]
    ? Omit<Value, '$each'> & {
        $each: readonly CheckArrayElementWrite<Schemas, Path, Elem>[];
      }
    : never
  : CheckArrayElementWrite<Schemas, Path, Value>;

type CheckArrayWrite<Schemas, Actual> = Actual extends object
  ? {
      [K in keyof Actual]: CheckPushValue<Schemas, K, Actual[K]>;
    }
  : Actual;

type CheckPullValue<Schemas, Path, Value> = Path extends string
  ? ArrayItemToken<SchemaAtRoot<Schemas, Path>> extends infer Item
    ? [Item] extends [never]
      ? Value
      : Value extends ExtraWriteValue<Item>
        ? CheckArrayElementWrite<Schemas, Path, Value>
        : CheckAdditionalFilterToken<Item, Value>
    : Value
  : Value;

type CheckPullWrite<Schemas, Actual> = Actual extends object
  ? {
      [K in keyof Actual]: CheckPullValue<Schemas, K, Actual[K]>;
    }
  : Actual;

type CheckPullAllWrite<Schemas, Actual> = Actual extends object
  ? {
      [K in keyof Actual]: Actual[K] extends readonly (infer Elem)[]
        ? readonly CheckArrayElementWrite<Schemas, K, Elem>[]
        : Actual[K];
    }
  : Actual;

type CheckSetWrite<Doc, Write, Schemas, S> =
  CheckKnownKeys<
    NonNullable<MongooseUpdateOperators<Doc, Write>['$set']>,
    S
  > extends infer Checked
    ? Checked extends object
      ? {
          [K in keyof Checked]: CheckAdditionalPath<Schemas, K, Checked[K]>;
        }
      : Checked
    : never;

type CheckOperatorWrite<Doc, Write, Schemas, Op, Actual> = Op extends
  '$set' | '$setOnInsert'
  ? CheckSetWrite<Doc, Write, Schemas, Actual>
  : Op extends '$push' | '$addToSet'
    ? CheckKnownKeys<
        NonNullable<MongooseUpdateOperators<Doc, Write>[Op]>,
        Actual
      > extends infer Checked
      ? Checked extends never
        ? never
        : CheckArrayWrite<Schemas, Checked>
      : never
    : Op extends '$pull'
      ? CheckKnownKeys<
          NonNullable<MongooseUpdateOperators<Doc, Write>['$pull']>,
          Actual
        > extends infer Checked
        ? Checked extends never
          ? never
          : CheckPullWrite<Schemas, Checked>
        : never
      : Op extends '$pullAll'
        ? CheckKnownKeys<
            NonNullable<MongooseUpdateOperators<Doc, Write>['$pullAll']>,
            Actual
          > extends infer Checked
          ? Checked extends never
            ? never
            : CheckPullAllWrite<Schemas, Checked>
          : never
        : Op extends keyof MongooseUpdateOperators<Doc, Write>
          ? CheckKnownKeys<NonNullable<MongooseUpdateOperators<Doc, Write>[Op]>, Actual>
          : never;

/** `Query.set` / 文档 `set` 的单路径赋值检查。 */
export type StrictSetPath<
  Raw,
  Schemas extends Record<string, unknown>,
  Path extends UpdatePath<QueryDocument<Raw>>,
  V,
> = V &
  MongooseSetValue<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>, Path> &
  CheckAdditionalPath<Schemas, Path, V>;

/** `Query.set` / 文档 `set` 的对象赋值检查。 */
export type StrictSetValues<
  Raw,
  Schemas extends Record<string, unknown>,
  V,
> = CheckSetWrite<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>, Schemas, V> & V;

type PipelineAssignExpected<Doc, Write> = NonNullable<
  Extract<MongoosePipelineUpdate<Doc, Write>, { $set: unknown }>['$set']
>;

type PipelineProjectExpected<Doc, Write> = NonNullable<
  Extract<MongoosePipelineUpdate<Doc, Write>, { $project: unknown }>['$project']
>;

/** 带 `$` 算子、路径表达式或表达式数组的值按聚合表达式检查。 */
type IsPipelineExpr<V> = [V] extends [`$${string}`]
  ? true
  : [V] extends [readonly unknown[]]
    ? true
    : V extends
          | Date
          | mongo.ObjectId
          | mongo.Decimal128
          | Buffer
          | mongo.Binary
          | mongo.Long
          | Uint8Array
          | RegExp
      ? false
      : V extends object
        ? [`$${string}` & keyof V] extends [never]
          ? false
          : true
        : false;

type CheckPipelineAssignWrite<Doc, Write, Schemas, S> =
  CheckKnownKeys<PipelineAssignExpected<Doc, Write>, S> extends infer Checked
    ? Checked extends object
      ? {
          [K in keyof Checked]: true extends IsPipelineExpr<Checked[K]>
            ? CheckExpr<Doc, Checked[K]>
            : CheckAdditionalPath<Schemas, K, Checked[K]>;
        }
      : Checked
    : never;

type CheckPipelineProjectWrite<Doc, Write, P> =
  CheckKnownKeys<PipelineProjectExpected<Doc, Write>, P> extends infer Checked
    ? Checked extends object
      ? {
          [K in keyof Checked]: K extends string
            ? [CheckProjection<Doc, { [Path in K]: Checked[K] }>[K]] extends [never]
              ? K extends DocumentPath<Doc>
                ? CheckExpr<Doc, Checked[K]>
                : never
              : Checked[K]
            : never;
        }
      : Checked
    : never;

type CheckPipelineReplaceWrite<Doc, Write, Schemas, Root> = Root extends string
  ? Root extends `$${infer Path}`
    ? Path extends DocumentPath<Doc>
      ? Root
      : never
    : never
  : CheckSetWrite<Doc, Write, Schemas, Root> extends infer Written
    ? [Written] extends [never]
      ? CheckExpr<Doc, Root>
      : Written
    : never;

type CheckPipelineUpdateWrite<Doc, Write, Schemas, Stage> = Stage extends {
  $set: infer S;
}
  ? { $set: CheckPipelineAssignWrite<Doc, Write, Schemas, S> }
  : Stage extends { $addFields: infer S }
    ? { $addFields: CheckPipelineAssignWrite<Doc, Write, Schemas, S> }
    : Stage extends { $project: infer S }
      ? { $project: CheckPipelineProjectWrite<Doc, Write, S> }
      : Stage extends { $replaceRoot: { newRoot: infer Root } }
        ? {
            $replaceRoot: {
              newRoot: CheckPipelineReplaceWrite<Doc, Write, Schemas, Root>;
            };
          }
        : Stage extends { $replaceWith: infer Root }
          ? {
              $replaceWith: CheckPipelineReplaceWrite<Doc, Write, Schemas, Root>;
            }
          : Stage extends { $unset: infer Paths }
            ? {
                $unset: CheckKnownKeys<UpdatePath<Doc> | UpdatePath<Doc>[], Paths>;
              }
            : never;

/**
 * 更新文档在 const 推断后仍要拦住未知键、错误算子和非法 additional 动态值。
 * 不能只靠与 `MongooseUpdate` 相交：泛型推断会丢掉多余属性检查。
 */
type CheckUpdateWrite<
  Raw,
  Schemas extends Record<string, unknown>,
  U,
> = U extends readonly unknown[]
  ? U extends readonly []
    ? never
    : {
        [I in keyof U]: CheckPipelineUpdateWrite<
          QueryDocument<Raw>,
          MongooseCreate<Raw, Schemas>,
          Schemas,
          U[I]
        >;
      }
  : U extends object
    ? [keyof U] extends [never]
      ? never
      : {
          [K in keyof U]: K extends keyof MongooseUpdateOperators<
            QueryDocument<Raw>,
            MongooseCreate<Raw, Schemas>
          >
            ? CheckOperatorWrite<
                QueryDocument<Raw>,
                MongooseCreate<Raw, Schemas>,
                Schemas,
                K,
                U[K]
              >
            : never;
        }
    : never;

/** 更新入口：按写入形状和 additional 动态键检查字面量。 */
export type StrictUpdate<
  Raw,
  Schemas extends Record<string, unknown>,
  U,
> = CheckUpdateWrite<Raw, Schemas, U>;
