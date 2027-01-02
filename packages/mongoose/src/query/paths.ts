import type { Buffer } from 'node:buffer';
import type { mongo } from 'mongoose';

type PrevDepth = [never, 0, 1, 2, 3];

type DepthLimit = 4;

type PathPrevDepth = [never, 0, 1, 2, 3, 4, 5, 6, 7];

type PathDepthLimit = 8;

/**
 * 数组下标。不能用 `${number}`：它会把 `'0.1'` 也当成单个下标，
 * `matrix.0.1` 就会和 `matrix.${number}` 撞车，`$set` 的值类型被收成 `never`。
 */
type ArrayIndex = `${bigint}`;

/**
 * `const` 推断会把数组字面量收成深层 `readonly`。
 * 查询等值与写入都必须同时接受可变数组和只读数组；tuple 仍保持位置与长度。
 */
export type DeepReadonlyArray<T> = T extends readonly unknown[]
  ? T extends readonly [unknown, ...unknown[]]
    ? { readonly [K in keyof T]: DeepReadonlyArray<T[K]> }
    : readonly DeepReadonlyArray<T[number]>[]
  : T;

type IsTupleArray<T> = T extends readonly unknown[]
  ? number extends T['length']
    ? false
    : true
  : false;

type TupleIndexPath<T extends readonly unknown[]> = Exclude<keyof T, keyof any[]> &
  `${number}`;

/** 固定长度 tuple 用 `'0' | '1'`；普通数组和 rest tuple 仍用数字下标。 */
type ArrayIndexPath<Arr extends readonly unknown[]> =
  true extends IsTupleArray<Arr>
    ? TupleIndexPath<Arr>
    : TupleIndexPath<Arr> extends never
      ? ArrayIndex
      : TupleIndexPath<Arr> | ArrayIndex;

type IndexValue<T> = string extends keyof T ? T[string] : never;

type ArrayItem<Value> = NonNullable<Value> extends readonly (infer Item)[] ? Item : never;

type IsMapValue<T> =
  NonNullable<T> extends ReadonlyMap<string, infer _Value> ? true : false;

type MapValueOf<T> =
  NonNullable<T> extends ReadonlyMap<string, infer Value> ? Value : never;

/**
 * 取出文档字段在查询里看到的值。
 * 可选字段按去掉 `undefined` 后的类型处理。
 * 支持 `items.0.sku`、`matrix.0.1` 这类数组下标，以及索引对象上的动态键。
 * 数组本身不当成普通对象，避免把 `map` / `length` 解析成路径值。
 */
export type PathValue<
  Doc,
  Path extends string,
  Depth extends number = PathDepthLimit,
> = Depth extends 0
  ? never
  : NonNullable<Doc> extends readonly unknown[]
    ? PathValueAfter<Doc, Path, PathPrevDepth[Depth]>
    : Path extends `${infer Head}.${infer Rest}`
      ? Head extends keyof Doc
        ? PathValueAfter<Doc[Head], Rest, PathPrevDepth[Depth]>
        : Head extends ArrayIndex
          ? PathValue<ArrayItem<Doc>, Rest, PathPrevDepth[Depth]>
          : string extends keyof Doc
            ? PathValue<IndexValue<Doc>, Rest, PathPrevDepth[Depth]>
            : never
      : Path extends keyof Doc
        ? Doc[Path]
        : Path extends ArrayIndex
          ? ArrayItem<Doc>
          : IsMapValue<Doc> extends true
            ? Path extends `${infer _Key}.${infer Rest}`
              ? PathValue<MapValueOf<Doc>, Rest, PathPrevDepth[Depth]>
              : MapValueOf<Doc>
            : string extends keyof Doc
              ? IndexValue<Doc>
              : never;

/** MongoDB 数组位置符：`$` / `$[]` / `$[elem]`。 */
type ArrayPositionalIndex = '$' | '$[]' | `$[${string}]`;

type IsArrayIndex<Key extends string> = Key extends ArrayIndex | ArrayPositionalIndex
  ? true
  : false;

type PathValueAfter<Value, Rest extends string, Depth extends number> = Depth extends 0
  ? never
  : NonNullable<Value> extends readonly (infer Item)[]
    ? Rest extends `${infer Idx}.${infer Tail}`
      ? true extends IsArrayIndex<Idx>
        ? PathValue<Item, Tail, Depth>
        : PathValue<Item, Rest, Depth>
      : true extends IsArrayIndex<Rest>
        ? Rest extends keyof NonNullable<Value>
          ? NonNullable<Value>[Rest & keyof NonNullable<Value>]
          : Item
        : PathValue<Item, Rest, Depth>
    : IsMapValue<Value> extends true
      ? Rest extends `${infer _Key}.${infer Tail}`
        ? PathValue<MapValueOf<Value>, Tail, Depth>
        : MapValueOf<Value>
      : PathValue<NonNullable<Value>, Rest, Depth>;

type ScalarValue =
  | string
  | number
  | boolean
  | bigint
  | mongo.Long
  | Date
  | mongo.ObjectId
  | mongo.Decimal128
  | mongo.UUID
  | Buffer
  | mongo.Binary
  | Uint8Array
  | RegExp
  | null;

type IsScalar<Value> =
  NonNullable<Value> extends infer Item
    ? Item extends ScalarValue
      ? true
      : false
    : false;

type HasStringIndex<T> =
  IsMapValue<T> extends true ? true : string extends keyof T ? true : false;

type NestedPath<K extends string, Value, Depth extends number> = Depth extends 0
  ? never
  : IsScalar<Value> extends true
    ? never
    : NonNullable<Value> extends readonly unknown[]
      ? ArrayNestedPath<K, NonNullable<Value>, Depth>
      : HasStringIndex<NonNullable<Value>> extends true
        ? `${K}.${string}`
        : NonNullable<Value> extends object
          ? `${K}.${DocumentPath<NonNullable<Value>, PrevDepth[Depth]>}`
          : never;

/**
 * 数组元素上还能继续走的相对路径。
 * 内层仍是数组时必须再写下标，不能省略成 `grid.o`，也不能把数组当成对象去取 `map` / `length`。
 */
type ArrayElementPath<Item, Depth extends number> = Depth extends 0
  ? never
  : IsScalar<Item> extends true
    ? never
    : NonNullable<Item> extends readonly unknown[]
      ? | ArrayIndexPath<NonNullable<Item>>
        | `${ArrayIndexPath<NonNullable<Item>>}.${ArrayElementPath<
            NonNullable<Item>[number],
            PrevDepth[Depth]
          >}`
      : HasStringIndex<NonNullable<Item>> extends true
        ? `${string}`
        : NonNullable<Item> extends object
          ? DocumentPath<NonNullable<Item>, PrevDepth[Depth]>
          : never;

type ArrayNestedPath<
  K extends string,
  Arr extends readonly unknown[],
  Depth extends number,
> =
  | `${K}.${ArrayIndexPath<Arr>}`
  | (ArrayElementPath<Arr[number], Depth> extends infer Rel
      ? [Rel] extends [never]
        ? never
        : `${K}.${Rel & string}` | `${K}.${ArrayIndexPath<Arr>}.${Rel & string}`
      : never);

/**
 * 文档上可用于 filter / sort / projection / update 的路径。
 *
 * 含顶层字段、已知嵌套对象的点路径、数组元素字段、数组下标、
 * `field.array(field.array(...))` 的多层下标，以及带字符串索引的对象
 * （如 `field.record()`）上的动态键。
 * 深度上限 4，避免递归类型把实例化撑爆。
 */
export type DocumentPath<Doc, Depth extends number = DepthLimit> = [
  keyof Doc & string,
] extends [never]
  ? never
  : {
      [K in keyof Doc & string]: K | NestedPath<K, Doc[K], Depth>;
    }[keyof Doc & string];

/** 查询文档：模型字段加上 `_id`（若定义时未声明）。 */
export type QueryDocument<Raw> = '_id' extends keyof Raw
  ? Raw
  : { _id: mongo.ObjectId } & Raw;

type NumericValue = number | bigint | mongo.Decimal128;

/** 路径对应值是否可做数值更新（`$inc` / `$mul` / `$min` / `$max`）。 */
export type NumericPath<Doc> = {
  [P in DocumentPath<Doc>]: NonNullable<PathValue<Doc, P>> extends NumericValue
    ? P
    : never;
}[DocumentPath<Doc>];

/** `$mod` 只适用于 Number；BigInt / Decimal128 在 mongoose 里会 cast 失败。 */
export type ModPath<Doc> = {
  [P in DocumentPath<Doc>]: NonNullable<PathValue<Doc, P>> extends number ? P : never;
}[DocumentPath<Doc>];

/** 路径对应值是否为日期，供 `$currentDate` 使用。 */
export type DatePath<Doc> = {
  [P in DocumentPath<Doc>]: NonNullable<PathValue<Doc, P>> extends Date ? P : never;
}[DocumentPath<Doc>];

/** 路径对应值是否为数组，供 `$push` / `$pull` 等使用。 */
export type ArrayPath<Doc> = {
  [P in DocumentPath<Doc>]: NonNullable<PathValue<Doc, P>> extends readonly unknown[]
    ? P
    : never;
}[DocumentPath<Doc>];

export type ArrayElement<Doc, Path extends ArrayPath<Doc>> =
  NonNullable<PathValue<Doc, Path>> extends readonly (infer Item)[] ? Item : never;

type ArrayPositionalSelf<Path extends string> =
  `${Path}.$` | `${Path}.$[]` | `${Path}.$[${string}]`;

type ArrayPositionalNested<Doc, Path extends ArrayPath<Doc>> =
  ArrayElement<Doc, Path> extends infer Item
    ? ArrayElementPath<Item, DepthLimit> extends infer Rel
      ? [Rel] extends [never]
        ? never
        : `${ArrayPositionalSelf<Path>}.${Rel & string}`
      : never
    : never;

/**
 * 更新路径：文档路径，加上 `items.$` / `items.$[]` / `items.$[elem]` 这类数组位置符。
 * 查询 / 投影仍只用 `DocumentPath`。
 */
export type UpdatePath<Doc> =
  | DocumentPath<Doc>
  | {
      [P in ArrayPath<Doc>]: ArrayPositionalSelf<P> | ArrayPositionalNested<Doc, P>;
    }[ArrayPath<Doc>];
