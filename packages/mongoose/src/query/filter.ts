import type { Buffer } from 'node:buffer';
import type { mongo } from 'mongoose';
import type { ArrayElement, ArrayPath, DocumentPath, PathValue } from './paths';

/**
 * mongoose@9.13.6 的查找条件类型是 `QueryFilter<T>`。
 *
 * 当时的实际表现：
 * - `RootFilterOperators` 继承 BSON `Document`（`{ [key: string]: any }`），
 *   未知字段名不会报错，IDE 在 `find({ n` 处通常只能看到 `$and` / `$or` / `$nor`
 * - 已知字段的值类型写错时，`find` 可能掉进最后一个 `Query<any, any>` 重载，报错很难读
 * - `$match` 在 pipeline 里是 `QueryFilter<any>`，字段和值都不检查
 *
 * 官方这样设计是为了让旧驱动继续接受服务器新增算子，以及点路径 / 递归类型推不准时不报假错。
 * 本包不承担那层向前兼容：只接受当前模型路径。
 * 查询入口的参数类型必须带上 `MongooseFilter`，否则 `CheckFilter` 这种按已写键映射的检查类型无法给 IDE 补全字段名。
 * MongoDB 本身支持的写法要能过：正则等值、数组下标、`$type` 数组、`$not: /re/`、
 * `$text` / `$expr` / `$where` 等。未知字段和未知算子仍报错。
 * 若后续 mongoose 去掉 `Document` 索引签名、并让 `find` 补全字段名，以官方类型为准，再收缩本文件。
 */

type StringPattern = string | RegExp | mongo.BSONRegExp;

type QueryScalar<T> =
  NonNullable<T> extends mongo.ObjectId
    ? mongo.ObjectId | string
    : NonNullable<T> extends mongo.UUID
      ? mongo.UUID | string
      : NonNullable<T> extends Date
        ? Date | string | number
        : NonNullable<T> extends mongo.Decimal128
          ? mongo.Decimal128 | string | number
          : NonNullable<T> extends Buffer | mongo.Binary | Uint8Array
            ? Buffer | mongo.Binary | Uint8Array | string
            : NonNullable<T> extends ReadonlyMap<string, infer Value>
              ? | ReadonlyMap<string, Value>
                | { readonly [key: string]: QueryScalar<Value> }
              : NonNullable<T> extends string
                ? NonNullable<T> | RegExp | mongo.BSONRegExp
                : NonNullable<T>;

type EqualityValue<T> =
  NonNullable<T> extends readonly (infer Item)[]
    ? QueryScalar<T> | EqualityValue<Item> | (null extends T ? null : never)
    : QueryScalar<T> | (null extends T ? null : never);

/** 数组字段的比较 / 正则按元素类型生效，与 mongoose `SchemaArray` 一致。 */
type QueryElement<T> = NonNullable<T> extends readonly (infer Item)[] ? Item : T;

type ComparisonOps<T> =
  NonNullable<QueryElement<T>> extends
    number | bigint | Date | mongo.Decimal128 | mongo.ObjectId | mongo.UUID | string
    ? {
        $gt?: QueryScalar<QueryElement<T>>;
        $gte?: QueryScalar<QueryElement<T>>;
        $lt?: QueryScalar<QueryElement<T>>;
        $lte?: QueryScalar<QueryElement<T>>;
      }
    : {};

type StringOps<T> =
  NonNullable<QueryElement<T>> extends string
    ? {
        $regex?: StringPattern;
        $options?: string;
      }
    : {};

type NumberOps<T> =
  NonNullable<T> extends number
    ? {
        $mod?: readonly [number, number];
      }
    : {};

type BitwiseValue = number | readonly number[] | Buffer | mongo.Binary | Uint8Array;

type BitwiseOps<T> =
  NonNullable<T> extends number | bigint | Buffer | mongo.Binary | Uint8Array
    ? {
        $bitsAllClear?: BitwiseValue;
        $bitsAllSet?: BitwiseValue;
        $bitsAnyClear?: BitwiseValue;
        $bitsAnySet?: BitwiseValue;
      }
    : {};

type GeoOps<T> =
  NonNullable<T> extends readonly unknown[] | object
    ? NonNullable<T> extends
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
        | ReadonlyMap<string, unknown>
      ? {}
      : {
          $geoIntersects?: { $geometry: Record<string, unknown> };
          $geoWithin?: Record<string, unknown>;
          $near?: Record<string, unknown>;
          $nearSphere?: Record<string, unknown>;
          $maxDistance?: number;
        }
    : {};

/** MongoDB `$type` 可用的 BSON 类型别名与数值代号。 */
export type MongooseBsonType =
  | number
  | 'double'
  | 'string'
  | 'object'
  | 'array'
  | 'binData'
  | 'undefined'
  | 'objectId'
  | 'bool'
  | 'date'
  | 'null'
  | 'regex'
  | 'dbPointer'
  | 'javascript'
  | 'symbol'
  | 'javascriptWithScope'
  | 'int'
  | 'timestamp'
  | 'long'
  | 'decimal'
  | 'minKey'
  | 'maxKey';

type IsScalarObject<T> =
  NonNullable<T> extends
    | Date
    | mongo.ObjectId
    | mongo.Decimal128
    | mongo.UUID
    | mongo.Long
    | Buffer
    | mongo.Binary
    | Uint8Array
    ? true
    : false;

type ArrayOps<Doc, Path extends string> =
  Path extends ArrayPath<Doc>
    ? {
        $all?: readonly EqualityValue<ArrayElement<Doc, Path>>[];
        $size?: number;
        $elemMatch?: ArrayElement<Doc, Path> extends readonly unknown[]
          ? never
          : IsScalarObject<ArrayElement<Doc, Path>> extends true
            ? FieldCondition<Doc, Path, ArrayElement<Doc, Path>>
            : ArrayElement<Doc, Path> extends object
              ? MongooseFilter<ArrayElement<Doc, Path>>
              : FieldCondition<Doc, Path, ArrayElement<Doc, Path>>;
      }
    : {};

type NotOperator<Doc, Path extends string, T> =
  | FieldOperators<Doc, Path, T>
  | (NonNullable<QueryElement<T>> extends string ? StringPattern : never);

type InValue<T> =
  NonNullable<T> extends readonly (infer Item)[]
    ? EqualityValue<T> | EqualityValue<Item>
    : EqualityValue<T>;

type FieldOperators<Doc, Path extends string, T> = {
  $eq?: EqualityValue<T>;
  $ne?: EqualityValue<T>;
  $in?: readonly InValue<T>[];
  $nin?: readonly InValue<T>[];
  $exists?: boolean;
  $not?: NotOperator<Doc, Path, T>;
  $type?: MongooseBsonType | readonly MongooseBsonType[];
} & ComparisonOps<T> &
  StringOps<T> &
  NumberOps<T> &
  BitwiseOps<T> &
  GeoOps<T> &
  ArrayOps<Doc, Path>;

export type MongooseCondition<Doc, Path extends DocumentPath<Doc>> = FieldCondition<
  Doc,
  Path,
  PathValue<Doc, Path>
>;

/** `equals` / `gt` / `ne` 等 Query 方法接受的等值，含 mongoose 可 cast 的写法。 */
export type MongooseEquality<Doc, Path extends DocumentPath<Doc>> = EqualityValue<
  PathValue<Doc, Path>
>;

/** `in` / `nin` 的候选值。数组字段可写元素值。 */
export type MongooseInValue<Doc, Path extends DocumentPath<Doc>> = InValue<
  PathValue<Doc, Path>
>;

/** `elemMatch` 条件：子文档走过滤，标量数组走字段算子。 */
export type MongooseElemMatch<Doc, Path extends ArrayPath<Doc>> =
  ArrayElement<Doc, Path> extends readonly unknown[]
    ? never
    : IsScalarObject<ArrayElement<Doc, Path>> extends true
      ? FieldCondition<Doc, Path, ArrayElement<Doc, Path>>
      : ArrayElement<Doc, Path> extends object
        ? MongooseFilter<ArrayElement<Doc, Path>>
        : FieldCondition<Doc, Path, ArrayElement<Doc, Path>>;

/** `$pull` 条件：元素等值，或针对该元素的查询算子 / 子文档条件。 */
export type MongoosePullCondition<Item> = FieldCondition<{ elem: Item }, 'elem', Item>;

type FieldCondition<Doc, Path extends string, T> =
  | EqualityValue<T>
  | (NonNullable<T> extends readonly (infer Item)[]
      ? EqualityValue<Item> | readonly EqualityValue<Item>[]
      : never)
  | (NonNullable<T> extends readonly (infer Item)[]
      ? NestedDoc<Item> extends infer Nested
        ? [Nested] extends [never]
          ? never
          : MongooseFilter<Nested>
        : never
      : NonNullable<T> extends object
        ? NonNullable<T> extends
            | Date
            | mongo.ObjectId
            | mongo.Decimal128
            | mongo.UUID
            | mongo.Long
            | Buffer
            | mongo.Binary
            | Uint8Array
            | ReadonlyMap<string, unknown>
          ? never
          : MongooseFilter<NonNullable<T>>
        : never)
  | FieldOperators<Doc, Path, T>;

type PathConditions<Doc> = {
  [P in DocumentPath<Doc>]?: FieldCondition<Doc, P, PathValue<Doc, P>>;
};

type ExprPath<Doc> = `$${DocumentPath<Doc>}`;

/** `$expr` 里常用的聚合表达式。字段路径必须落在当前模型上。 */
type ExprLiteral = number | boolean | null | Date | (string & {});

type ExprAtom<Doc> = ExprLiteral | ExprPath<Doc> | `$$${string}`;

type MongooseExprOperators<Doc> = {
  $and?: readonly MongooseExpr<Doc>[];
  $or?: readonly MongooseExpr<Doc>[];
  $not?: MongooseExpr<Doc>;
  $eq?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $ne?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $gt?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $gte?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $lt?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $lte?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $in?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $cmp?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $switch?: {
    branches: readonly {
      case: MongooseExpr<Doc>;
      then: MongooseExpr<Doc>;
    }[];
    default?: MongooseExpr<Doc>;
  };
  $let?: {
    vars: Record<string, MongooseExpr<Doc>>;
    in: MongooseExpr<Doc>;
  };
  $cond?:
    | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>, MongooseExpr<Doc>]
    | {
        if: MongooseExpr<Doc>;
        then: MongooseExpr<Doc>;
        else: MongooseExpr<Doc>;
      };
  $ifNull?: readonly MongooseExpr<Doc>[];
  $add?: readonly MongooseExpr<Doc>[];
  $subtract?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $multiply?: readonly MongooseExpr<Doc>[];
  $divide?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $mod?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $abs?: MongooseExpr<Doc>;
  $ceil?: MongooseExpr<Doc>;
  $floor?: MongooseExpr<Doc>;
  $round?: MongooseExpr<Doc> | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $sqrt?: MongooseExpr<Doc>;
  $pow?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $exp?: MongooseExpr<Doc>;
  $ln?: MongooseExpr<Doc>;
  $log?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $log10?: MongooseExpr<Doc>;
  $trunc?: MongooseExpr<Doc> | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $concat?: readonly MongooseExpr<Doc>[];
  $concatArrays?: readonly MongooseExpr<Doc>[];
  $split?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $substrCP?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>, MongooseExpr<Doc>];
  $strLenCP?: MongooseExpr<Doc>;
  $indexOfCP?:
    | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>]
    | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>, MongooseExpr<Doc>]
    | readonly [
        MongooseExpr<Doc>,
        MongooseExpr<Doc>,
        MongooseExpr<Doc>,
        MongooseExpr<Doc>,
      ];
  $toLower?: MongooseExpr<Doc>;
  $toUpper?: MongooseExpr<Doc>;
  $trim?: MongooseExpr<Doc> | { input: MongooseExpr<Doc>; chars?: string };
  $year?: MongooseExpr<Doc>;
  $month?: MongooseExpr<Doc>;
  $dayOfMonth?: MongooseExpr<Doc>;
  $hour?: MongooseExpr<Doc>;
  $minute?: MongooseExpr<Doc>;
  $second?: MongooseExpr<Doc>;
  $dateToString?: {
    format?: string;
    date: MongooseExpr<Doc>;
    timezone?: string;
    onNull?: MongooseExpr<Doc>;
  };
  $first?: MongooseExpr<Doc>;
  $last?: MongooseExpr<Doc>;
  $isArray?: readonly [MongooseExpr<Doc>];
  $reverseArray?: MongooseExpr<Doc>;
  $slice?:
    | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>]
    | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>, MongooseExpr<Doc>];
  $mergeObjects?: MongooseExpr<Doc> | readonly MongooseExpr<Doc>[];
  $objectToArray?: MongooseExpr<Doc>;
  $arrayToObject?: MongooseExpr<Doc>;
  $setUnion?: readonly MongooseExpr<Doc>[];
  $setIntersection?: readonly MongooseExpr<Doc>[];
  $setDifference?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $type?: MongooseExpr<Doc>;
  $rand?: Record<string, never>;
  $regexMatch?: {
    input: MongooseExpr<Doc>;
    regex: string | RegExp;
    options?: string;
  };
  $arrayElemAt?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  $filter?: {
    input: MongooseExpr<Doc>;
    as?: string;
    cond: MongooseExpr<Doc>;
    limit?: MongooseExpr<Doc>;
  };
  $map?: {
    input: MongooseExpr<Doc>;
    as?: string;
    in: MongooseExpr<Doc>;
  };
  $toString?: MongooseExpr<Doc>;
  $toInt?: MongooseExpr<Doc>;
  $toDouble?: MongooseExpr<Doc>;
  $toDecimal?: MongooseExpr<Doc>;
  $toDate?: MongooseExpr<Doc>;
  $toBool?: MongooseExpr<Doc>;
  /** MongoDB 4.0 起可用。 */
  $toLong?: MongooseExpr<Doc>;
  /** MongoDB 4.0 起可用。 */
  $toObjectId?: MongooseExpr<Doc>;
  /** MongoDB 8.0 起可用。 */
  $toUUID?: MongooseExpr<Doc>;
  $size?: MongooseExpr<Doc>;
  /**
   * Queryable Encryption 前缀匹配。MongoDB 8.2 起可用。
   * 只用于已启用 Queryable Encryption 的加密字段。
   */
  $encStrStartsWith?: { input: ExprPath<Doc>; prefix: string };
  /**
   * Queryable Encryption 后缀匹配。MongoDB 8.2 起可用。
   * 只用于已启用 Queryable Encryption 的加密字段。
   */
  $encStrEndsWith?: { input: ExprPath<Doc>; suffix: string };
  /**
   * Queryable Encryption 子串匹配。MongoDB 8.2 起可用。
   * 只用于已启用 Queryable Encryption 的加密字段。
   */
  $encStrContains?: { input: ExprPath<Doc>; substring: string };
  /**
   * Queryable Encryption 规范化等值。MongoDB 8.2 起可用。
   * 只用于已启用 Queryable Encryption 的加密字段。
   */
  $encStrNormalizedEq?: { input: ExprPath<Doc>; string: string };
};

export type MongooseExpr<Doc> =
  ExprAtom<Doc> | readonly MongooseExpr<Doc>[] | MongooseExprOperators<Doc>;

/**
 * 严格查找条件。
 *
 * 不继承 `Document`，因此未知字段、未知算子会报错。
 * 支持顶层字段、点路径、数组下标、嵌套对象、数组元素匹配、正则，
 * 以及 `$and` / `$or` / `$nor` / `$text` / `$expr` / `$where` / `$jsonSchema`。
 *
 * 版本与部署：
 * - `$text`：MongoDB 2.6 起可用，需要 text 索引
 * - `$where`：早期版本即有，官方不建议用于新查询
 * - `$expr`：MongoDB 3.6 起可用
 * - `$jsonSchema`：MongoDB 3.6 起可用
 * - `$comment` 对象形式：MongoDB 4.4 起可用
 */
export type MongooseFilter<Doc> = PathConditions<Doc> & {
  $and?: MongooseFilter<Doc>[];
  $or?: MongooseFilter<Doc>[];
  $nor?: MongooseFilter<Doc>[];
  /** 字符串形式早期即有；对象形式自 MongoDB 4.4 起可用。 */
  $comment?: string | Record<string, unknown>;
  /** MongoDB 2.6 起可用，需要 text 索引。 */
  $text?: {
    $search: string;
    $language?: string;
    $caseSensitive?: boolean;
    $diacriticSensitive?: boolean;
  };
  $where?: string | ((this: Doc) => boolean);
  /** MongoDB 3.6 起可用。 */
  $expr?: MongooseExpr<Doc>;
  /** MongoDB 3.6 起可用。 */
  $jsonSchema?: Record<string, unknown>;
};

type CheckPrev = [never, 0, 1, 2, 3, 4, 5, 6, 7, 8];

export type CheckExpr<Doc, Expr, Depth extends number = 8> = Depth extends 0
  ? Expr
  : Expr extends `$${infer Path}`
    ? Path extends DocumentPath<Doc>
      ? Expr
      : Path extends `$${string}`
        ? Expr
        : never
    : Expr extends readonly unknown[]
      ? { [K in keyof Expr]: CheckExpr<Doc, Expr[K], CheckPrev[Depth]> }
      : Expr extends (...args: never[]) => unknown
        ? Expr
        : Expr extends object
          ? {
              [K in keyof Expr]: K extends `$${string}`
                ? K extends keyof ExprOperators<Doc>
                  ? Expr[K] extends ExprOperators<Doc>[K]
                    ? CheckExpr<Doc, Expr[K], CheckPrev[Depth]>
                    : never
                  : never
                : CheckExpr<Doc, Expr[K], CheckPrev[Depth]>;
            }
          : Expr;

type ExprOperators<Doc> = MongooseExprOperators<Doc>;

type FilterLeaf =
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
  | mongo.BSONRegExp
  | null
  | undefined;

type IsLeaf<Value> = Value extends FilterLeaf
  ? true
  : Value extends ReadonlyMap<string, unknown>
    ? true
    : Value extends (...args: never[]) => unknown
      ? true
      : false;

type HasOperatorKey<Value> = [keyof Value & `$${string}`] extends [never] ? false : true;

type NestedDoc<Value> =
  NonNullable<Value> extends readonly unknown[]
    ? never
    : NonNullable<Value> extends infer Item
      ? Item extends object
        ? Item extends FilterLeaf | ReadonlyMap<string, unknown>
          ? never
          : Item
        : never
      : never;

type CheckNotValue<
  Doc,
  Path extends DocumentPath<Doc>,
  T,
  Value,
  Depth extends number,
> = Value extends StringPattern
  ? NonNullable<QueryElement<T>> extends string
    ? Value
    : never
  : CheckFieldOperators<Doc, Path, T, Value, Depth>;

type CheckOperatorKey<
  Doc,
  Path extends DocumentPath<Doc>,
  T,
  Key,
  Value,
  Depth extends number,
> = Key extends '$elemMatch'
  ? Path extends ArrayPath<Doc>
    ? CheckElemMatch<Doc, Path, Value, Depth>
    : never
  : Key extends '$not'
    ? CheckNotValue<Doc, Path, T, Value, Depth>
    : Value extends FieldOperators<Doc, Path, T>[Key & keyof FieldOperators<Doc, Path, T>]
      ? Value
      : never;

/** 逐键检查字段算子，避免 `extends` 放过未知键。 */
type CheckFieldOperators<
  Doc,
  Path extends DocumentPath<Doc>,
  T,
  Value,
  Depth extends number,
> = Value extends object
  ? IsLeaf<Value> extends true
    ? never
    : {
        [K in keyof Value]: K extends keyof FieldOperators<Doc, Path, T>
          ? CheckOperatorKey<Doc, Path, T, K, Value[K], Depth>
          : never;
      }
  : never;

type CheckScalarElemMatch<Doc, Path extends ArrayPath<Doc>, Value, Depth extends number> =
  IsLeaf<Value> extends true
    ? Value
    : Value extends readonly unknown[]
      ? Value
      : CheckFieldOperators<Doc, Path, ArrayElement<Doc, Path>, Value, Depth>;

export type CheckElemMatch<
  Doc,
  Path extends DocumentPath<Doc>,
  Value,
  Depth extends number = 5,
> =
  Path extends ArrayPath<Doc>
    ? NestedDoc<ArrayElement<Doc, Path>> extends infer Item
      ? [Item] extends [never]
        ? CheckScalarElemMatch<Doc, Path, Value, Depth>
        : Value extends object
          ? CheckFilter<Item, Value, CheckPrev[Depth]>
          : never
      : Value
    : never;

type CheckObjectCondition<
  Doc,
  Path extends DocumentPath<Doc>,
  Value,
  Depth extends number,
> =
  HasOperatorKey<Value> extends true
    ? CheckFieldOperators<Doc, Path, PathValue<Doc, Path>, Value, Depth>
    : unknown extends PathValue<Doc, Path>
      ? Value
      : NonNullable<PathValue<Doc, Path>> extends readonly (infer Elem)[]
        ? NestedDoc<Elem> extends infer Nested
          ? [Nested] extends [never]
            ? never
            : Value extends object
              ? CheckFilter<Nested, Value, CheckPrev[Depth]>
              : never
          : never
        : NonNullable<PathValue<Doc, Path>> extends ReadonlyMap<string, infer MapItem>
          ? CheckMapCondition<MapItem, Value>
          : NestedDoc<PathValue<Doc, Path>> extends infer Nested
            ? [Nested] extends [never]
              ? never
              : CheckFilter<Nested, Value, CheckPrev[Depth]>
            : never;

type CheckMapCondition<Item, Value> =
  Value extends ReadonlyMap<string, unknown>
    ? Value
    : Value extends object
      ? {
          [K in keyof Value]: Value[K] extends EqualityValue<Item> ? Value[K] : never;
        }
      : never;

export type CheckCondition<
  Doc,
  Path extends DocumentPath<Doc>,
  Value,
  Depth extends number = 5,
> =
  Value extends MongooseCondition<Doc, Path>
    ? IsLeaf<Value> extends true
      ? Value
      : Value extends readonly unknown[]
        ? Value
        : Value extends object
          ? CheckObjectCondition<Doc, Path, Value, Depth>
          : Value
    : never;

type CheckFilterList<Doc, List, Depth extends number> = List extends readonly [
  infer First,
  ...infer Rest,
]
  ? [CheckFilter<Doc, First, Depth>, ...CheckFilterList<Doc, Rest, Depth>]
  : List extends readonly (infer Item)[]
    ? CheckFilter<Doc, Item, Depth>[]
    : never;

/**
 * 检查 filter 字面量。
 * 未知字段、未知算子、类型不匹配、未知 `$` 路径都会变成 `never`。
 * 不用 `F extends MongooseFilter`：那种写法会关掉多余属性检查。
 */
export type CheckFilter<Doc, Filter, Depth extends number = 5> = Depth extends 0
  ? Filter
  : {
      [K in keyof Filter]: K extends '$and' | '$or' | '$nor'
        ? CheckFilterList<Doc, Filter[K], CheckPrev[Depth]>
        : K extends '$expr'
          ? CheckExpr<Doc, Filter[K]>
          : K extends '$comment' | '$text' | '$where' | '$jsonSchema'
            ? Filter[K] extends MongooseFilter<Doc>[K]
              ? Filter[K]
              : never
            : K extends DocumentPath<Doc>
              ? CheckCondition<Doc, K, Filter[K], Depth>
              : never;
    };
