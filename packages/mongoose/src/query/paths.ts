import type { Buffer } from 'node:buffer';
import type { mongo } from 'mongoose';

type PrevDepth = [never, 0, 1, 2, 3];

type DepthLimit = 4;

type IndexValue<T> = string extends keyof T ? T[string] : never;

type ArrayItem<Value> = NonNullable<Value> extends readonly (infer Item)[] ? Item : never;

type IsMapValue<T> =
  NonNullable<T> extends ReadonlyMap<string, infer _Value> ? true : false;

type MapValueOf<T> =
  NonNullable<T> extends ReadonlyMap<string, infer Value> ? Value : never;

/**
 * 取出文档字段在查询里看到的值。
 * 可选字段按去掉 `undefined` 后的类型处理。
 * 支持 `items.0.sku` 这类数组下标，以及索引对象上的动态键。
 */
export type PathValue<
  Doc,
  Path extends string,
> = Path extends `${infer Head}.${infer Rest}`
  ? Head extends keyof Doc
    ? PathValueAfter<Doc[Head], Rest>
    : Head extends `${number}`
      ? PathValue<ArrayItem<Doc>, Rest>
      : string extends keyof Doc
        ? PathValue<IndexValue<Doc>, Rest>
        : never
  : Path extends keyof Doc
    ? Doc[Path]
    : Path extends `${number}`
      ? ArrayItem<Doc>
      : IsMapValue<Doc> extends true
        ? Path extends `${infer _Key}.${infer Rest}`
          ? PathValue<MapValueOf<Doc>, Rest>
          : MapValueOf<Doc>
        : string extends keyof Doc
          ? IndexValue<Doc>
          : never;

/** MongoDB 数组位置符：`$` / `$[]` / `$[elem]`。 */
type ArrayPositionalIndex = '$' | '$[]' | `$[${string}]`;

type IsArrayIndex<Key extends string> = Key extends `${number}` | ArrayPositionalIndex
  ? true
  : false;

type PathValueAfter<Value, Rest extends string> =
  NonNullable<Value> extends readonly (infer Item)[]
    ? Rest extends `${infer Idx}.${infer Tail}`
      ? true extends IsArrayIndex<Idx>
        ? PathValue<Item, Tail>
        : PathValue<Item, Rest>
      : true extends IsArrayIndex<Rest>
        ? Item
        : PathValue<Item, Rest>
    : IsMapValue<Value> extends true
      ? Rest extends `${infer _Key}.${infer Tail}`
        ? PathValue<MapValueOf<Value>, Tail>
        : MapValueOf<Value>
      : PathValue<NonNullable<Value>, Rest>;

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
    : NonNullable<Value> extends readonly (infer Item)[]
      ? ArrayNestedPath<K, Item, Depth>
      : HasStringIndex<NonNullable<Value>> extends true
        ? `${K}.${string}`
        : NonNullable<Value> extends object
          ? `${K}.${DocumentPath<NonNullable<Value>, PrevDepth[Depth]>}`
          : never;

type ArrayNestedPath<K extends string, Item, Depth extends number> =
  | `${K}.${number}`
  | (IsScalar<Item> extends true
      ? never
      : HasStringIndex<NonNullable<Item>> extends true
        ? `${K}.${number}.${string}` | `${K}.${string}`
        : NonNullable<Item> extends object
          ? | `${K}.${DocumentPath<NonNullable<Item>, PrevDepth[Depth]>}`
            | `${K}.${number}.${DocumentPath<NonNullable<Item>, PrevDepth[Depth]>}`
          : never);

/**
 * 文档上可用于 filter / sort / projection / update 的路径。
 *
 * 含顶层字段、已知嵌套对象的点路径、数组元素字段、数组下标，
 * 以及带字符串索引的对象（如 `field.record()`）上的动态键。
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
    ? IsScalar<Item> extends true
      ? never
      : HasStringIndex<NonNullable<Item>> extends true
        ? ArrayPositionalSelf<Path> | `${ArrayPositionalSelf<Path>}.${string}`
        : NonNullable<Item> extends object
          ? `${ArrayPositionalSelf<Path>}.${DocumentPath<NonNullable<Item>>}`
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
