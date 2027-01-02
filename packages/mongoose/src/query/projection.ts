import type { Buffer } from 'node:buffer';
import type { mongo } from 'mongoose';
import type { ArrayElement, ArrayPath, DocumentPath, PathValue } from './paths';
import type { CheckElemMatch, MongooseFilter } from './filter';

/**
 * mongoose@9.13.6：
 * - `ProjectionType<T> = (InclusionProjection<T> & AnyObject) | (ExclusionProjection<T> & AnyObject) | string | readonly string[]`
 * - `AnyObject` 让未知投影字段通过
 * - `Query.sort()` 接受 `Record<string, SortOrder>`，未知键不报错
 * - `Query.select()` 接受 `Record<string, number | boolean | string | object>`
 * - 带投影的 `find` 虽有 `ApplyProjection`，但投影本身仍可写未知键
 *
 * 本包的投影和排序只接受当前模型路径，并按选出的字段收窄返回值。
 * `CheckSort` / `CheckProjection` 必须带上全部合法字段，否则 `sort({ })` / `select({ })` 只能看到已写键，空对象没有提示。
 * MongoDB / mongoose 支持的写法要能过：字符串投影、`$slice` / `$elemMatch`、
 * `$meta`、位置投影 `items.$`，以及 `'-createdAt name'` 这种排序字符串。
 * `findAndCount` 把 `null` / `undefined` / `{}` / `[]` 视为空排序，与 mongoose 运行时一致。
 * Schema 的 `defaultSort` 不能是空对象或空数组。
 */

type ProjectionFlag = 0 | 1 | boolean;

type PositionalPath<Doc> =
  `${ArrayPath<Doc>}.$` | `${ArrayPath<Doc>}.$[]` | `${ArrayPath<Doc>}.$[${string}]`;

type ProjectionPath<Doc> = DocumentPath<Doc> | PositionalPath<Doc>;

type ArrayProjectionOps<Doc, Path extends string> =
  Path extends ArrayPath<Doc>
    ? | {
          /** 截取数组。 */ $slice: number | readonly [number, number] | [number, number];
        }
      | {
          /** 只返回匹配的数组元素。 */
          $elemMatch: NonNullable<ArrayElement<Doc, Path>> extends object
            ? MongooseFilter<NonNullable<ArrayElement<Doc, Path>>>
            : Record<string, unknown>;
        }
    : never;

type MetaProjection = {
  /** 投影元数据，如 `textScore`。 */
  $meta: string;
};

type NestedProjection<Doc, Path extends string> =
  Path extends DocumentPath<Doc>
    ? NestedDocProjection<PathValue<Doc, Path>> extends infer Nested
      ? [Nested] extends [never]
        ? Path extends ArrayPath<Doc>
          ? NestedDocProjection<ArrayElement<Doc, Path>> extends infer Item
            ? [Item] extends [never]
              ? never
              : MongooseProjection<Item>
            : never
          : never
        : MongooseProjection<Nested>
      : never
    : never;

/** 投影值直接展开，补全详情要看到 `0 | 1 | boolean` 和 `$slice` / `$elemMatch`。 */
export type MongooseProjectionValue<Doc, Path extends string> =
  | ProjectionFlag
  | MetaProjection
  | ArrayProjectionOps<Doc, Path>
  | NestedProjection<Doc, Path>;

/** 投影对象。只接受当前模型路径，以及 `$slice` / `$elemMatch` / `$meta`。 */
export type MongooseProjection<Doc> = {
  [P in ProjectionPath<Doc>]?:
    | 0
    | 1
    | boolean
    | { $meta: string }
    | ArrayProjectionOps<Doc, P>
    | NestedProjection<Doc, P>;
};

/** 选择字段的字符串 token。 */
export type MongooseSelectToken<Doc> =
  DocumentPath<Doc> | `-${DocumentPath<Doc>}` | `+${DocumentPath<Doc>}`;

type SelectToken<Doc> = MongooseSelectToken<Doc>;

type SelectString<Doc, Spec extends string> = Spec extends `${infer First} ${infer Rest}`
  ? First extends SelectToken<Doc>
    ? SelectString<Doc, Rest> extends never
      ? never
      : Spec
    : never
  : Spec extends SelectToken<Doc>
    ? Spec
    : never;

/** 选择或排除字段。可写路径、`'-path'` / `'+path'`、路径数组或投影对象。 */
export type MongooseSelect<Doc> =
  MongooseProjection<Doc> | SelectToken<Doc> | readonly SelectToken<Doc>[] | string;

/** 投影参数。与 `MongooseSelect` 相同。 */
export type MongooseProjectionArg<Doc> = MongooseSelect<Doc>;

type OnlyKeys<Value, Keys extends string> = [Exclude<keyof Value, Keys>] extends [never]
  ? true
  : false;

type NestedDocProjection<Value> =
  NonNullable<Value> extends readonly unknown[]
    ? never
    : NonNullable<Value> extends infer Nested
      ? Nested extends object
        ? Nested extends
            | Date
            | Buffer
            | mongo.Binary
            | Uint8Array
            | RegExp
            | mongo.ObjectId
            | mongo.Decimal128
            | mongo.UUID
            | mongo.Long
            | ReadonlyMap<string, unknown>
          ? never
          : Nested
        : never
      : never;

type NestedProjectionDoc<Doc, Path extends string> =
  Path extends DocumentPath<Doc> ? NestedDocProjection<PathValue<Doc, Path>> : never;

type CheckSliceProjection<Value> = Value extends {
  $slice: number | readonly [number, number] | [number, number];
}
  ? true extends OnlyKeys<Value, '$slice'>
    ? Value
    : never
  : never;

type CheckElemMatchProjection<Doc, Path extends string, Value> =
  Path extends ArrayPath<Doc>
    ? Value extends { $elemMatch: infer Match }
      ? true extends OnlyKeys<Value, '$elemMatch'>
        ? { $elemMatch: CheckElemMatch<Doc, Path, Match> }
        : never
      : never
    : never;

type CheckMetaProjection<Value> = Value extends MetaProjection
  ? true extends OnlyKeys<Value, '$meta'>
    ? Value
    : never
  : never;

type CheckProjectionValue<Doc, Path extends string, Value> = Value extends ProjectionFlag
  ? Value
  : Value extends object
    ? '$meta' extends keyof Value
      ? CheckMetaProjection<Value>
      : Path extends ArrayPath<Doc>
        ? '$slice' extends keyof Value
          ? CheckSliceProjection<Value>
          : '$elemMatch' extends keyof Value
            ? CheckElemMatchProjection<Doc, Path, Value>
            : NestedDocProjection<
                  ArrayElement<Doc, Path & ArrayPath<Doc>>
                > extends infer Nested
              ? [Nested] extends [never]
                ? never
                : CheckProjectionObject<Nested, Value>
              : never
        : NestedProjectionDoc<Doc, Path> extends infer Nested
          ? [Nested] extends [never]
            ? never
            : CheckProjectionObject<Nested, Value>
          : never
    : never;

type CheckProjectionObject<Doc, Proj> = MongooseProjection<Doc> & {
  [K in keyof Proj]: K extends ProjectionPath<Doc>
    ? CheckProjectionValue<Doc, K & string, Proj[K]>
    : CheckMetaProjection<Proj[K]>;
};

export type CheckProjection<Doc, Proj> = Proj extends string
  ? SelectString<Doc, Proj>
  : Proj extends readonly (infer Item)[]
    ? [Item] extends [SelectToken<Doc>]
      ? Proj
      : never
    : Proj extends object
      ? CheckProjectionObject<Doc, Proj>
      : never;

export type CheckSelect<Doc, Spec> = CheckProjection<Doc, Spec>;

export type SortOrder = 1 | -1 | 'asc' | 'ascending' | 'desc' | 'descending';

/** 排序值直接展开，hover / 补全要看到 `1 | -1 | 'asc' | ...`，不能停在内部别名。 */
export type MongooseSortValue = SortOrder | { $meta: string };

/** 排序对象。只接受当前模型路径，以及 `$natural`。 */
export type MongooseSort<Doc> = {
  [P in DocumentPath<Doc>]?:
    1 | -1 | 'asc' | 'ascending' | 'desc' | 'descending' | { $meta: string };
} & {
  /** 按磁盘顺序排序。 */
  $natural?: 1 | -1;
};

/** 排序字符串 token，如 `'title'` / `'-createdAt'`。 */
export type MongooseSortToken<Doc> =
  DocumentPath<Doc> | `-${DocumentPath<Doc>}` | `+${DocumentPath<Doc>}`;

type SortToken<Doc> = MongooseSortToken<Doc>;

/** `[路径, 方向]` 排序列表。 */
export type MongooseSortList<Doc> = readonly (readonly [DocumentPath<Doc>, SortOrder])[];

type SortString<Doc, Spec extends string> = Spec extends `${infer First} ${infer Rest}`
  ? First extends SortToken<Doc>
    ? SortString<Doc, Rest> extends never
      ? never
      : Spec
    : never
  : Spec extends SortToken<Doc>
    ? Spec
    : never;

/** 排序参数。可写对象、字符串、列表或 `Map`。 */
export type MongooseSortArg<Doc> =
  MongooseSort<Doc> | SortToken<Doc> | MongooseSortList<Doc> | string;

type CheckSortField<Doc, Key, Value> = Key extends '$natural'
  ? Value extends 1 | -1
    ? Value
    : never
  : Key extends DocumentPath<Doc>
    ? Value extends SortOrder
      ? Value
      : CheckMetaProjection<Value>
    : CheckMetaProjection<Value>;

type CheckSortObject<Doc, Sort> = MongooseSort<Doc> & {
  [K in keyof Sort]: CheckSortField<Doc, K, Sort[K]>;
};

export type CheckSort<Doc, Spec> = Spec extends string
  ? SortString<Doc, Spec>
  : Spec extends ReadonlyMap<infer Key, infer Value>
    ? [Key] extends [DocumentPath<Doc> | '$natural']
      ? Value extends MongooseSortValue
        ? Spec
        : never
      : never
    : Spec extends readonly (infer Item)[]
      ? [Item] extends [readonly [DocumentPath<Doc>, SortOrder]]
        ? Spec
        : never
      : Spec extends object
        ? CheckSortObject<Doc, Spec>
        : never;

/** mongoose `isEmptyObject`：`null` / `{}` / `[]` 都算空排序。 */
export type IsEmptySort<Spec> = [Spec] extends [null | undefined]
  ? true
  : Spec extends string
    ? false
    : Spec extends ReadonlyMap<unknown, unknown>
      ? false
      : Spec extends readonly unknown[]
        ? number extends Spec['length']
          ? false
          : Spec['length'] extends 0
            ? true
            : false
        : Spec extends object
          ? keyof Spec extends never
            ? true
            : false
          : false;

type RootKey<Path extends string> = Path extends `${infer Head}.${string}` ? Head : Path;

type IsDottedKey<Key extends string> = Key extends `${string}.${string}` ? true : false;

type IsElemMatch<Value> = Value extends { $elemMatch: unknown } ? true : false;

type IsNonDefiningModifier<Value> = Value extends { $slice: unknown } | { $meta: string }
  ? true
  : false;

type IsExclusionValue<Value> = Value extends 0 | false ? true : false;

type IsProjectionRecord<Value> = Value extends object
  ? Value extends readonly unknown[]
    ? false
    : Value extends (...args: never[]) => unknown
      ? false
      : Value extends Date
        ? false
        : true
  : false;

type NextDepth<Depth extends readonly unknown[]> = [...Depth, unknown];

type ObjectHasInclusionFlag<
  Value,
  Depth extends readonly unknown[] = [],
> = Depth['length'] extends 6
  ? false
  : IsProjectionRecord<Value> extends true
    ? true extends {
        [K in keyof Value]: Value[K] extends 1 | true
          ? true
          : IsElemMatch<Value[K]> extends true
            ? true
            : IsNonDefiningModifier<Value[K]> extends true
              ? false
              : ObjectHasInclusionFlag<Value[K], NextDepth<Depth>>;
      }[keyof Value]
      ? true
      : false
    : false;

type ObjectHasExclusionFlag<
  Value,
  Depth extends readonly unknown[] = [],
> = Depth['length'] extends 6
  ? false
  : IsProjectionRecord<Value> extends true
    ? true extends {
        [K in keyof Value]: IsExclusionValue<Value[K]> extends true
          ? true
          : IsNonDefiningModifier<Value[K]> extends true
            ? false
            : IsElemMatch<Value[K]> extends true
              ? false
              : ObjectHasExclusionFlag<Value[K], NextDepth<Depth>>;
      }[keyof Value]
      ? true
      : false
    : false;

/**
 * mongoose `isInclusive`：`$slice` / `$meta` 不定义投影；`$elemMatch` 单独算包含，
 * 但只要出现排除字段就整份按排除投影处理。顶层 `_id: 1` 不单独把排除投影改成包含。
 * 嵌套对象只按投影标记判断，避免把表达式对象递归成投影。
 */
type NestedDefinesInclusion<Value> =
  IsNonDefiningModifier<Value> extends true
    ? false
    : IsElemMatch<Value> extends true
      ? false
      : Value extends 1 | true
        ? true
        : ObjectHasInclusionFlag<Value>;

type NestedDefinesExclusion<Value> =
  IsNonDefiningModifier<Value> extends true
    ? false
    : IsElemMatch<Value> extends true
      ? false
      : IsExclusionValue<Value> extends true
        ? true
        : ObjectHasInclusionFlag<Value> extends true
          ? false
          : ObjectHasExclusionFlag<Value>;

type DefiningInclusionKeys<Proj, IsNested extends boolean> = {
  [K in keyof Proj & string]: NestedDefinesInclusion<Proj[K]> extends true
    ? IsDottedKey<K> extends true
      ? K
      : IsNested extends false
        ? K extends '_id'
          ? never
          : K
        : K
    : never;
}[keyof Proj & string];

type DefiningExclusionKeys<Proj> = {
  [K in keyof Proj & string]: NestedDefinesExclusion<Proj[K]> extends true ? K : never;
}[keyof Proj & string];

type ElemMatchKeys<Proj> = {
  [K in keyof Proj & string]: IsElemMatch<Proj[K]> extends true ? K : never;
}[keyof Proj & string];

type TopLevelIdIncluded<Proj> = Proj extends { _id: infer Id }
  ? Id extends 1 | true
    ? true
    : false
  : false;

type IsInclusion<Proj, IsNested extends boolean = false> = [
  DefiningInclusionKeys<Proj, IsNested>,
] extends [never]
  ? [DefiningExclusionKeys<Proj>] extends [never]
    ? [ElemMatchKeys<Proj>] extends [never]
      ? IsNested extends true
        ? false
        : TopLevelIdIncluded<Proj>
      : true
    : false
  : true;

type IsExclusion<Proj, IsNested extends boolean = false> =
  IsInclusion<Proj, IsNested> extends true
    ? false
    : [DefiningExclusionKeys<Proj>] extends [never]
      ? false
      : true;

type IsKeptInInclusion<Value> = Value extends
  { $slice: unknown } | { $elemMatch: unknown }
  ? true
  : NestedDefinesInclusion<Value> extends true
    ? true
    : Value extends 1 | true
      ? true
      : false;

type IncludedKeys<Proj> = {
  [K in keyof Proj]: IsKeptInInclusion<Proj[K]> extends true
    ? RootKey<K & string>
    : never;
}[keyof Proj];

type TopLevelExcludedKeys<Proj> = {
  [K in keyof Proj & string]: IsDottedKey<K> extends true
    ? never
    : IsExclusionValue<Proj[K]> extends true
      ? K
      : never;
}[keyof Proj & string];

type MetaKeys<Proj> = {
  [K in keyof Proj]: Proj[K] extends { $meta: string } ? K : never;
}[keyof Proj];

type MetaValue<Meta> = Meta extends
  'textScore' | 'searchScore' | 'vectorSearchScore' | 'indexKey' | 'recordId'
  ? number
  : Meta extends 'searchHighlights'
    ? readonly Record<string, unknown>[]
    : Meta extends 'scoreDetails' | 'searchScoreDetails'
      ? Record<string, unknown>
      : unknown;

type MetaFields<Proj> = {
  [K in MetaKeys<Proj> & string]: Proj[K] extends { $meta: infer Meta }
    ? MetaValue<Meta>
    : unknown;
};

type NestedInclusion<Proj, Key extends string> =
  Proj extends Record<Key, infer Value>
    ? Value extends object
      ? Value extends { $slice: unknown } | { $elemMatch: unknown } | { $meta: string }
        ? never
        : Value
      : never
    : never;

type DottedRests<Proj, Key extends string> = {
  [P in keyof Proj]: P extends `${Key}.${infer Rest}` ? Rest : never;
}[keyof Proj];

type DottedInclusion<Proj, Key extends string> = [DottedRests<Proj, Key>] extends [never]
  ? never
  : { [R in DottedRests<Proj, Key> & string]: 1 };

type NestedExclusion<Proj, Key extends string> =
  Proj extends Record<Key, infer Value>
    ? Value extends object
      ? Value extends { $slice: unknown } | { $elemMatch: unknown } | { $meta: string }
        ? never
        : NestedDefinesExclusion<Value> extends true
          ? Value
          : never
      : never
    : never;

type DottedExclusionRests<Proj, Key extends string> = {
  [P in keyof Proj]: P extends `${Key}.${infer Rest}`
    ? IsExclusionValue<Proj[P]> extends true
      ? Rest
      : never
    : never;
}[keyof Proj];

type DottedExclusion<Proj, Key extends string> = [
  DottedExclusionRests<Proj, Key>,
] extends [never]
  ? never
  : { [R in DottedExclusionRests<Proj, Key> & string]: 0 };

type ApplyIncludedValue<Doc, Proj, Key extends string> = Key extends keyof Doc
  ? [NestedInclusion<Proj, Key>] extends [never]
    ? [DottedInclusion<Proj, Key>] extends [never]
      ? Doc[Key]
      : ApplyProjection<NonNullable<Doc[Key]>, DottedInclusion<Proj, Key>>
    : ApplyProjection<NonNullable<Doc[Key]>, NestedInclusion<Proj, Key>>
  : never;

type ApplyExcludedValue<Doc, Proj, Key extends string> = Key extends keyof Doc
  ? [NestedExclusion<Proj, Key>] extends [never]
    ? [DottedExclusion<Proj, Key>] extends [never]
      ? Doc[Key]
      : ApplyProjection<NonNullable<Doc[Key]>, DottedExclusion<Proj, Key>>
    : ApplyProjection<NonNullable<Doc[Key]>, NestedExclusion<Proj, Key>>
  : never;

type HasInclusionOrExclusion<Proj> =
  IsInclusion<Proj> extends true ? true : IsExclusion<Proj> extends true ? true : false;

type IsPositionalProjection<Proj> = Proj extends object
  ? [Exclude<keyof Proj, '$' | '$[]' | `$[${string}]`>] extends [never]
    ? true
    : false
  : false;

/** 数组投影落到元素上；`items.$` 只保留匹配元素，字段仍完整。 */
type ApplyArrayProjection<Doc, Proj> = Doc extends readonly (infer Item)[]
  ? true extends IsPositionalProjection<Proj>
    ? Doc
    : ApplyProjection<NonNullable<Item>, Proj>[]
  : Doc;

/** 按投影收窄文档。包含投影默认保留 `_id`，除非显式排除。 */
export type ApplyProjection<Doc, Proj> = [Proj] extends [null | undefined]
  ? Doc
  : Doc extends readonly unknown[]
    ? ApplyArrayProjection<Doc, Proj>
    : Proj extends string
      ? ApplySelectString<Doc, Proj>
      : Proj extends readonly (infer Item)[]
        ? Item extends string
          ? ApplySelectArray<Doc, Proj>
          : Doc
        : Proj extends object
          ? ApplyProjectionObject<Doc, Proj>
          : Doc;

type KeepId<Proj> = Proj extends { _id: 0 | false } ? never : '_id';

type ShowDoc<T> = { [K in keyof T]: T[K] } & {};

type AttachMeta<Doc, Proj> = [keyof MetaFields<Proj>] extends [never]
  ? ShowDoc<Doc>
  : ShowDoc<Doc & MetaFields<Proj>>;

type ApplyInclusion<Doc, Proj> = AttachMeta<
  {
    [K in (IncludedKeys<Proj> | KeepId<Proj>) & keyof Doc]: ApplyIncludedValue<
      Doc,
      Proj,
      K & string
    >;
  },
  Proj
>;

type ApplyExclusion<Doc, Proj> = AttachMeta<
  {
    [K in Exclude<keyof Doc, TopLevelExcludedKeys<Proj>>]: ApplyExcludedValue<
      Doc,
      Proj,
      K & string
    >;
  },
  Proj
>;

type ApplyProjectionObject<Doc, Proj> =
  HasInclusionOrExclusion<Proj> extends false
    ? AttachMeta<Doc, Proj>
    : IsInclusion<Proj> extends true
      ? ApplyInclusion<Doc, Proj>
      : ApplyExclusion<Doc, Proj>;

type SplitSelect<Spec extends string> = Spec extends `${infer First} ${infer Rest}`
  ? [First, ...SplitSelect<Rest>]
  : [Spec];

type UnionToIntersection<U> = (U extends unknown ? (arg: U) => void : never) extends (
  arg: infer I,
) => void
  ? I
  : never;

type TokenProjection<Token extends string> = Token extends `-${infer Path}`
  ? { [K in Path]: 0 }
  : Token extends `+${string}`
    ? {}
    : Token extends ''
      ? {}
      : { [K in Token]: 1 };

type ApplySelectString<Doc, Spec extends string> = ApplySelectTokens<
  Doc,
  SplitSelect<Spec>
>;

/** 字符串 / 数组投影先收成对象投影，点路径才能收窄嵌套字段。 */
type ApplySelectTokens<Doc, Tokens extends readonly string[]> = ApplyProjection<
  Doc,
  UnionToIntersection<TokenProjection<Tokens[number]>>
>;

/** 包含投影会丢掉未选出的字段；排除投影和空投影会保留。 */
export type ProjectionIsInclusion<Proj> = [Proj] extends [null | undefined]
  ? false
  : Proj extends string
    ? ProjectionIsInclusion<
        UnionToIntersection<TokenProjection<SplitSelect<Proj>[number]>>
      >
    : Proj extends readonly (infer Item)[]
      ? Item extends string
        ? ProjectionIsInclusion<UnionToIntersection<TokenProjection<Item>>>
        : false
      : Proj extends object
        ? IsInclusion<Proj>
        : false;

type ApplySelectArray<Doc, Spec> = Spec extends readonly string[]
  ? ApplySelectTokens<Doc, Spec>
  : Doc;

type IsFalsyProjection<Value> = Value extends 0 | false | '' | null | undefined
  ? true
  : false;

/** 把字符串 / 数组 / 对象投影收成对象投影，便于按 mongoose `select()` 规则合并。 */
export type NormalizeSelect<Sel> = [Sel] extends [null | undefined]
  ? {}
  : Sel extends string
    ? UnionToIntersection<TokenProjection<SplitSelect<Sel>[number]>>
    : Sel extends readonly (infer Item)[]
      ? [Item] extends [never]
        ? {}
        : Item extends string
          ? UnionToIntersection<TokenProjection<Item>>
          : {}
      : Sel extends object
        ? Sel
        : {};

type MergeInclusionSelect<Current, Next> = {
  [
    K in keyof Current as K extends keyof Next
      ? IsFalsyProjection<Next[K]> extends true
        ? never
        : K
      : K
  ]: K extends keyof Next
    ? IsFalsyProjection<Next[K]> extends true
      ? never
      : Next[K]
    : Current[K];
} & {
  [
    K in keyof Next as K extends keyof Current
      ? never
      : IsFalsyProjection<Next[K]> extends true
        ? never
        : K
  ]: Next[K];
};

type MergeExclusionSelect<Current, Next> = {
  [
    K in keyof Current as K extends keyof Next
      ? IsFalsyProjection<Next[K]> extends true
        ? K
        : never
      : K
  ]: Current[K];
} & {
  [
    K in keyof Next as IsFalsyProjection<Next[K]> extends true
      ? K extends keyof Current
        ? never
        : K
      : never
  ]: Next[K];
};

/**
 * mongoose `select()` 合并 `_fields`：包含投影会追加字段，排除投影会追加排除项；
 * 嵌套对象投影整段覆盖。
 */
export type MergeSelectProjection<Current, Sel> =
  HasInclusionOrExclusion<Current> extends false
    ? NormalizeSelect<Sel>
    : IsInclusion<Current> extends true
      ? MergeInclusionSelect<Current, NormalizeSelect<Sel>>
      : MergeExclusionSelect<Current, NormalizeSelect<Sel>>;
