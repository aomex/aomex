import type {
  EnumLike,
  EnumLikeValues,
  HashValidator,
  IpValidator,
  LiteralValue,
  Rule,
} from '@aomex/common';
import type { Buffer } from 'node:buffer';
import type { mongo } from 'mongoose';
import type {
  AnyOfField,
  ArrayField,
  AnyField,
  MongooseField,
  MapField,
  ObjectField,
  TupleField,
} from './field';

/** 字段可选 / 可空 / 默认值标记。 */
export type FieldFlags = {
  optional: boolean;
  nullable: boolean;
  hasDefault: boolean;
};

export type DefaultFieldFlags = {
  optional: false;
  nullable: false;
  hasDefault: false;
};

/** 覆盖标记时先去掉旧键，避免 `false & true` 收成 `never`。 */
export type FlagOptional<Flags extends FieldFlags> = Omit<Flags, 'optional'> & {
  optional: true;
};
export type FlagRequired<Flags extends FieldFlags> = Omit<Flags, 'optional'> & {
  optional: false;
};
export type FlagNullable<Flags extends FieldFlags> = Omit<Flags, 'nullable'> & {
  nullable: true;
};
export type FlagDefault<Flags extends FieldFlags> = Omit<Flags, 'hasDefault'> & {
  hasDefault: true;
};

export type StringShapeKind = 'email' | 'url' | 'ulid' | 'ip' | 'hash';

export type IpVersionArg = Parameters<Rule['ip']>[0];
export type HashAlgorithmArg = Parameters<Rule['hash']>[0];

export type StringEnumArg = readonly string[] | { readonly [key: string]: string };

export type NumberEnumArg = readonly number[] | EnumLike;

/** 嵌套裸对象字段表。 */
export type FieldTable = {
  [key: string]: FieldToken;
};

/** 模型字段：链式 MongooseField，或嵌套裸对象。 */
export type FieldToken = AnyField | FieldTable;

export type NormalizeFieldToken<T> = T extends AnyField
  ? T
  : T extends FieldTable
    ? ObjectField<InferFieldTable<T>, NormalizeFieldTable<T>, undefined>
    : never;

export type NormalizeFieldTable<T> = {
  [K in keyof T]: NormalizeFieldToken<T[K]>;
};

type ApplyFlags<T, Flags extends FieldFlags> = Flags['nullable'] extends true
  ? Flags['optional'] extends true
    ? T | null | undefined
    : Flags['hasDefault'] extends true
      ? T | null | undefined
      : T | null
  : Flags['optional'] extends true
    ? T | undefined
    : Flags['hasDefault'] extends true
      ? T | undefined
      : T;

type InferFieldValue<T> = T extends AnyField
  ? ApplyFlags<T['_type'], T['_flags']>
  : never;

type PrettifyTable<T> = {
  -readonly [K in keyof T]: T[K];
} & {};

export type InferFieldTable<T> = PrettifyTable<
  {
    [K in keyof T as undefined extends InferField<T[K]> ? never : K]: InferField<T[K]>;
  } & {
    [K in keyof T as undefined extends InferField<T[K]> ? K : never]?: InferField<T[K]>;
  }
>;

/** 从字段 token 推出文档值类型。 */
export type InferField<T> = T extends AnyField
  ? InferFieldValue<T>
  : T extends FieldTable
    ? InferFieldTable<T>
    : never;

export type InferFieldInputTable<T> = PrettifyTable<
  {
    [
      K in keyof T as true extends MongooseField.IsRequired<T[K]> ? K : never
    ]: InferFieldInput<T[K]>;
  } & {
    [
      K in keyof T as true extends MongooseField.IsRequired<T[K]> ? never : K
    ]?: InferFieldInput<T[K]>;
  }
>;

type InferObjectInput<T> =
  T extends ObjectField<infer _V, infer Props, infer Additional, infer Flags>
    ? ApplyFlags<
        Additional extends AnyField
          ? PrettifyTable<
              InferFieldInputTable<Props> & {
                [K: string]:
                  InferFieldInput<Additional> | InferFieldInput<Props[keyof Props]>;
              }
            >
          : InferFieldInputTable<Props>,
        Flags
      >
    : never;

/** 写入值：可空键可省略，嵌套 default 也可省略。 */
export type InferFieldInput<T> = T extends AnyField
  ? T['kind'] extends 'object'
    ? InferObjectInput<T>
    : T['kind'] extends 'array'
      ? T extends ArrayField<infer _V, infer Item, infer Flags>
        ? ApplyFlags<InferFieldInput<Item>[], Flags>
        : InferField<T>
      : T['kind'] extends 'tuple'
        ? T extends TupleField<infer _V, infer _P, infer Items, infer Rest, infer Flags>
          ? ApplyFlags<InferTupleInput<Items, Rest>, Flags>
          : InferField<T>
        : T['kind'] extends 'anyOf'
          ? T extends AnyOfField<infer _V, infer Members, infer Flags>
            ? ApplyFlags<InferMembersInput<Members>, Flags>
            : InferField<T>
          : T['kind'] extends 'map'
            ? T extends MapField<infer _V, infer Value, infer Flags>
              ? ApplyFlags<Map<string, InferFieldInput<Value>>, Flags>
              : InferField<T>
            : InferField<T>
  : T extends FieldTable
    ? InferFieldInputTable<T>
    : never;

type InferTupleInput<Items, Rest> = Items extends readonly [infer Head, ...infer Tail]
  ? [InferFieldInput<Head>, ...InferTupleInput<Tail, Rest>]
  : Rest extends AnyField
    ? InferFieldInput<Rest>[]
    : [];

type InferMembersInput<Members> = Members extends readonly [infer Head, ...infer Tail]
  ? InferFieldInput<Head> | InferMembersInput<Tail>
  : never;

export type InferFieldOutputTable<T> = PrettifyTable<
  {
    [
      K in keyof T as undefined extends InferFieldOutput<T[K]> ? never : K
    ]: InferFieldOutput<T[K]>;
  } & {
    [
      K in keyof T as undefined extends InferFieldOutput<T[K]> ? K : never
    ]?: InferFieldOutput<T[K]>;
  }
>;

type InferObjectOutput<T> =
  T extends ObjectField<infer _V, infer Props, infer Additional, infer Flags>
    ? ApplyFlags<
        Additional extends AnyField
          ? PrettifyTable<
              InferFieldOutputTable<Props> & {
                [K: string]:
                  InferFieldOutput<Additional> | InferFieldOutput<Props[keyof Props]>;
              }
            >
          : InferFieldOutputTable<Props>,
        OmitDefault<Flags>
      >
    : never;

type OmitDefault<Flags extends FieldFlags> = {
  optional: Flags['optional'];
  nullable: Flags['nullable'];
  hasDefault: false;
};

/** 读出值：default 已补上，不再带 undefined。 */
export type InferFieldOutput<T> = T extends AnyField
  ? T['kind'] extends 'object'
    ? InferObjectOutput<T>
    : T['kind'] extends 'array'
      ? T extends ArrayField<infer _V, infer Item, infer Flags>
        ? ApplyFlags<InferFieldOutput<Item>[], OmitDefault<Flags>>
        : InferField<T>
      : T['kind'] extends 'tuple'
        ? T extends TupleField<infer _V, infer _P, infer Items, infer Rest, infer Flags>
          ? ApplyFlags<InferTupleOutput<Items, Rest>, OmitDefault<Flags>>
          : InferField<T>
        : T['kind'] extends 'anyOf'
          ? T extends AnyOfField<infer _V, infer Members, infer Flags>
            ? ApplyFlags<InferMembersOutput<Members>, OmitDefault<Flags>>
            : InferField<T>
          : T['kind'] extends 'map'
            ? T extends MapField<infer _V, infer Value, infer Flags>
              ? ApplyFlags<Map<string, InferFieldOutput<Value>>, OmitDefault<Flags>>
              : InferField<T>
            : ApplyFlags<T['_type'], OmitDefault<T['_flags']>>
  : T extends FieldTable
    ? InferFieldOutputTable<T>
    : never;

type InferTupleOutput<Items, Rest> = Items extends readonly [infer Head, ...infer Tail]
  ? [InferFieldOutput<Head>, ...InferTupleOutput<Tail, Rest>]
  : Rest extends AnyField
    ? InferFieldOutput<Rest>[]
    : [];

type InferMembersOutput<Members> = Members extends readonly [infer Head, ...infer Tail]
  ? InferFieldOutput<Head> | InferMembersOutput<Tail>
  : never;

export type StringEnumValues<T> = T extends readonly (infer V)[]
  ? V
  : T extends { readonly [key: string]: string }
    ? EnumLikeValues<T>
    : never;

export type NumberEnumValues<T> = T extends readonly (infer V)[]
  ? V
  : T extends EnumLike
    ? EnumLikeValues<T>
    : never;

export type {
  Buffer,
  EnumLike,
  EnumLikeValues,
  HashValidator,
  IpValidator,
  LiteralValue,
  mongo,
};
