import type { Buffer } from 'node:buffer';
import type { mongo } from 'mongoose';
import type {
  ArrayElement,
  ArrayPath,
  DeepReadonlyArray,
  DocumentPath,
  PathValue,
} from './paths';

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
 * `MongooseFilter` 要把字段条件展开，hover 才能看到 `string` / `number` 这类字段类型，而不是 `FieldCondition<...>`。
 * 已知字段校验失败时不能把该键收成 `never`，否则报错只剩 `not assignable to never`，看不到该字段期望的类型。
 * 未知字段必须继续留在检查结果里并标成 `never`：整份回退到 `MongooseFilter` 时，`CheckAdditionalFilter` 会把未知键原样留下，错误会被交叉类型吃掉。
 * MongoDB 本身支持的写法要能过：正则等值、数组下标、`$type` 数组、`$not: /re/`、
 * `$text` / `$expr` / `$where` 等。未知字段和未知算子仍报错。
 * 若后续 mongoose 去掉 `Document` 索引签名、并让 `find` 补全字段名，以官方类型为准，再收缩本文件。
 * `$expr` 与聚合表达式共用 `MongooseExpr`；算子表必须保持可延迟展开，否则 TypeScript 6 会在普通 `find` 上触发 TS2589。
 */

type StringPattern = string | RegExp | mongo.BSONRegExp;

type RegexEquality<Regex extends boolean> = Regex extends true
  ? RegExp | mongo.BSONRegExp
  : never;

type IsRegexLeaf<T> = T extends RegExp | mongo.BSONRegExp ? true : false;

/**
 * 判断已写 filter 值里是否出现正则。
 * 补全用的 `MongooseFilter<Doc, false>` 不含正则等值，避免 `title: {` 漏出 `exec` / `test`；
 * 一旦字面量里写了 `RegExp` / `BSONRegExp`，再按完整等值类型放行。
 * 正则叶子必须先于深度上限判断，否则 `$and` / `$or` 套几层后合法正则会被当成没写。
 * `$and` / `$or` 每层会同时走进数组和对象；深度用尽仍看不到内部时按含正则处理，
 * 避免继续展开触发实例化过深，也避免扫不完的合法查询被拒。
 */
export type ContainsRegex<T, Depth extends readonly unknown[] = []> =
  true extends IsRegexLeaf<T>
    ? true
    : T extends string | number | boolean | bigint | null | undefined
      ? false
      : T extends
            | Date
            | mongo.ObjectId
            | mongo.Decimal128
            | mongo.UUID
            | mongo.Long
            | Buffer
            | mongo.Binary
            | Uint8Array
        ? false
        : T extends (...args: never[]) => unknown
          ? false
          : Depth['length'] extends 6
            ? true
            : T extends readonly (infer Item)[]
              ? ContainsRegex<Item, [...Depth, 0]>
              : T extends object
                ? true extends {
                    [K in keyof T]: ContainsRegex<T[K], [...Depth, 0]>;
                  }[keyof T]
                  ? true
                  : false
                : false;

/** 正在输入的 `{` 或已写算子对象；排除数组、日期、正则等叶子值。 */
type IsPlainConditionObject<T> = T extends readonly unknown[]
  ? false
  : IsLeaf<T> extends true
    ? false
    : T extends object
      ? true
      : false;

type HintPathCondition<Doc, Path extends DocumentPath<Doc>, Value> =
  true extends IsPlainConditionObject<Value>
    ? Show<
        FieldOperators<
          Doc,
          Path,
          PathValue<Doc, Path>,
          true extends ContainsRegex<Value> ? true : false
        >
      >
    : true extends ContainsRegex<Value>
      ? MongooseFilter<Doc>[Path]
      : MongooseFilter<Doc, false>[Path];

/**
 * `where(path, { })` 的对象条件：算子对象，以及子文档 / 数组元素上的嵌套过滤。
 * 等值、正则和数组字面量走另一路过载，避免对象补全漏出 `charAt` / `exec`。
 */
export type MongooseObjectCondition<Doc, Path extends DocumentPath<Doc>> = Show<
  Exclude<
    FieldCondition<Doc, Path, PathValue<Doc, Path>>,
    | EqualityValue<PathValue<Doc, Path>>
    | readonly EqualityValue<PathValue<Doc, Path>>[]
    | (NonNullable<PathValue<Doc, Path>> extends readonly (infer Item)[]
        ? EqualityValue<Item> | readonly EqualityValue<Item>[]
        : never)
  >
>;

/**
 * `where(path, value)` 的等值条件：标量、正则、数组，以及数组字段的元素值。
 */
export type MongooseLeafCondition<Doc, Path extends DocumentPath<Doc>> = Show<
  Exclude<MongooseCondition<Doc, Path>, MongooseObjectCondition<Doc, Path>>
>;

/**
 * 查找入口的补全外形。
 * 默认去掉正则等值，避免对象条件补全先列出正则成员；已写正则时回退到完整等值。
 * 字段值已经写成 `{` 时只保留算子对象，避免再漏出 `charAt` / `exec`。
 */
export type MongooseFilterHint<Doc, F> = {
  [K in keyof MongooseFilter<Doc, false>]: K extends keyof F
    ? K extends DocumentPath<Doc>
      ? HintPathCondition<Doc, K, F[K]>
      : true extends ContainsRegex<F[K]>
        ? MongooseFilter<Doc>[K]
        : MongooseFilter<Doc, false>[K]
    : MongooseFilter<Doc, false>[K];
} & {};

type QueryScalar<T, Regex extends boolean = true> =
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
                | { readonly [key: string]: QueryScalar<Value, Regex> }
              : // hydrate 是 bigint，lean / 聚合是 Long 或 number，查询条件三者都要能写
                bigint extends NonNullable<T>
                ? bigint | number | mongo.Long
                : mongo.Long extends NonNullable<T>
                  ? mongo.Long | bigint | number
                  : NonNullable<T> extends string
                    ? NonNullable<T> | RegexEquality<Regex>
                    : NonNullable<T> extends readonly unknown[]
                      ? NonNullable<T> | DeepReadonlyArray<NonNullable<T>>
                      : NonNullable<T>;

/** MongoDB 的 `{ field: null }` 同时匹配 `null` 与缺失字段。 */
type NullEquality<T> = null extends T ? null : undefined extends T ? null : never;

type EqualityValue<T, Regex extends boolean = true> =
  NonNullable<T> extends readonly (infer Item)[]
    ? QueryScalar<T, Regex> | EqualityValue<Item, Regex> | NullEquality<T>
    : QueryScalar<T, Regex> | NullEquality<T>;

/** 数组字段的比较 / 正则按元素类型生效，与 mongoose `SchemaArray` 一致。 */
type QueryElement<T> = NonNullable<T> extends readonly (infer Item)[] ? Item : T;

type ComparisonOps<T, Regex extends boolean = true> =
  NonNullable<QueryElement<T>> extends
    | number
    | bigint
    | mongo.Long
    | Date
    | mongo.Decimal128
    | mongo.ObjectId
    | mongo.UUID
    | string
    ? {
        /** 大于。 */
        $gt?: QueryScalar<QueryElement<T>, Regex>;
        /** 大于等于。 */
        $gte?: QueryScalar<QueryElement<T>, Regex>;
        /** 小于。 */
        $lt?: QueryScalar<QueryElement<T>, Regex>;
        /** 小于等于。 */
        $lte?: QueryScalar<QueryElement<T>, Regex>;
      }
    : {};

type StringOps<T> =
  NonNullable<QueryElement<T>> extends string
    ? {
        /** 正则匹配。 */
        $regex?: StringPattern;
        /** 正则选项，如 `i`。 */
        $options?: string;
      }
    : {};

type NumberOps<T> =
  NonNullable<T> extends number
    ? {
        /** 取余，写成 `[除数, 余数]`。 */
        $mod?: readonly [number, number];
      }
    : {};

type BitwiseValue = number | readonly number[] | Buffer | mongo.Binary | Uint8Array;

type BitwiseOps<T> =
  NonNullable<T> extends number | bigint | Buffer | mongo.Binary | Uint8Array
    ? {
        /** 指定位全部为 0。 */
        $bitsAllClear?: BitwiseValue;
        /** 指定位全部为 1。 */
        $bitsAllSet?: BitwiseValue;
        /** 指定位中至少一位为 0。 */
        $bitsAnyClear?: BitwiseValue;
        /** 指定位中至少一位为 1。 */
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
          /** 与给定几何相交。 */
          $geoIntersects?: { $geometry: Record<string, unknown> };
          /** 落在给定区域内。 */
          $geoWithin?: Record<string, unknown>;
          /** 按距离由近到远。 */
          $near?: Record<string, unknown>;
          /** 按球面距离由近到远。 */
          $nearSphere?: Record<string, unknown>;
          /** 最大距离。 */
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

type ArrayOps<Doc, Path extends string, T, Regex extends boolean = true> =
  NonNullable<T> extends readonly (infer Item)[]
    ? {
        /** 数组包含全部给定元素。 */
        $all?: readonly EqualityValue<Item, Regex>[];
        /** 数组长度。 */
        $size?: number;
        /** 至少一个数组元素满足条件。 */
        $elemMatch?: Item extends readonly unknown[]
          ? never
          : IsScalarObject<Item> extends true
            ? FieldCondition<Doc, Path, Item, Regex>
            : Item extends object
              ? MongooseFilter<Item, Regex>
              : FieldCondition<Doc, Path, Item, Regex>;
      }
    : {};

type NotOperator<Doc, Path extends string, T, Regex extends boolean = true> =
  | FieldOperators<Doc, Path, T, Regex>
  | (NonNullable<QueryElement<T>> extends string ? StringPattern : never);

type InValue<T, Regex extends boolean = true> =
  NonNullable<T> extends readonly (infer Item)[]
    ? EqualityValue<T, Regex> | EqualityValue<Item, Regex>
    : EqualityValue<T, Regex>;

/** 展开交叉类型，让 hover 直接看到 `$eq` / `$gte` 和字段取值类型。 */
type Expand<T> = { [K in keyof T]: T[K] } & {};

/** 去掉别名外壳，hover 显示展开后的联合成员。 */
type Show<T> = T extends infer U ? U : never;

type FieldOperators<Doc, Path extends string, T, Regex extends boolean = true> = Expand<
  {
    /** 等于。 */
    $eq?: EqualityValue<T, Regex>;
    /** 不等于。 */
    $ne?: EqualityValue<T, Regex>;
    /** 落在给定列表中。数组字段也可匹配元素值。 */
    $in?: readonly InValue<T, Regex>[];
    /** 不在给定列表中。 */
    $nin?: readonly InValue<T, Regex>[];
    /** 字段存在或不存在。 */
    $exists?: boolean;
    /** 对条件取反。 */
    $not?: NotOperator<Doc, Path, T, Regex>;
    /** BSON 类型。 */
    $type?: MongooseBsonType | readonly MongooseBsonType[];
  } & ComparisonOps<T, Regex> &
    StringOps<T> &
    NumberOps<T> &
    BitwiseOps<T> &
    GeoOps<T> &
    ArrayOps<Doc, Path, T, Regex>
>;

export type MongooseCondition<Doc, Path extends DocumentPath<Doc>> = Show<
  FieldCondition<Doc, Path, PathValue<Doc, Path>>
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

type FieldCondition<Doc, Path extends string, T, Regex extends boolean = true> =
  | EqualityValue<T, Regex>
  | (NonNullable<T> extends readonly (infer Item)[]
      ? EqualityValue<Item, Regex> | readonly EqualityValue<Item, Regex>[]
      : never)
  | (NonNullable<T> extends readonly (infer Item)[]
      ? NestedDoc<Item> extends infer Nested
        ? [Nested] extends [never]
          ? never
          : MongooseFilter<Nested, Regex>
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
          : MongooseFilter<NonNullable<T>, Regex>
        : never)
  | FieldOperators<Doc, Path, T, Regex>;

type PathConditions<Doc, Regex extends boolean = true> = {
  [P in DocumentPath<Doc>]?: Show<FieldCondition<Doc, P, PathValue<Doc, P>, Regex>>;
};

type ExprPath<Doc> = `$${DocumentPath<Doc>}`;

/** `$expr` 里常用的聚合表达式。字段路径必须落在当前模型上。 */
type ExprLiteral = number | boolean | null | Date | (string & {});

type ExprAtom<Doc> = ExprLiteral | ExprPath<Doc> | `$$${string}`;

/**
 * 用 interface 承载表达式算子，避免 `MongooseExpr` 递归展开时把整棵算子树实例化到深度上限。
 * TypeScript 6 在 `find({ title: { $in: [...] } })` 和 `$addFields` 上会因此报 TS2589。
 */
interface MongooseExprOperators<Doc> {
  /** 全部表达式为真。 */
  $and?: readonly MongooseExpr<Doc>[];
  /** 至少一个表达式为真。 */
  $or?: readonly MongooseExpr<Doc>[];
  /** 对表达式取反。 */
  $not?: MongooseExpr<Doc>;
  /** 两个表达式相等。 */
  $eq?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 两个表达式不相等。 */
  $ne?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 左边大于右边。 */
  $gt?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 左边大于等于右边。 */
  $gte?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 左边小于右边。 */
  $lt?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 左边小于等于右边。 */
  $lte?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 左边是否落在右边数组中。 */
  $in?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 比较两个表达式，返回 `-1` / `0` / `1`。 */
  $cmp?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 按分支选择结果。 */
  $switch?: {
    /** 分支列表。 */
    branches: readonly {
      /** 分支条件。 */
      case: MongooseExpr<Doc>;
      /** 条件成立时的结果。 */
      then: MongooseExpr<Doc>;
    }[];
    /** 没有分支命中时的结果。 */
    default?: MongooseExpr<Doc>;
  };
  /** 绑定变量后计算表达式。 */
  $let?: {
    /** 变量表。 */
    vars: Record<string, MongooseExpr<Doc>>;
    /** 使用变量计算的表达式。 */
    in: MongooseExpr<Doc>;
  };
  /** 条件表达式。 */
  $cond?:
    | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>, MongooseExpr<Doc>]
    | {
        /** 条件。 */
        if: MongooseExpr<Doc>;
        /** 条件为真时的结果。 */
        then: MongooseExpr<Doc>;
        /** 条件为假时的结果。 */
        else: MongooseExpr<Doc>;
      };
  /** 返回第一个非 null 表达式。 */
  $ifNull?: readonly MongooseExpr<Doc>[];
  /** 求和。 */
  $add?: readonly MongooseExpr<Doc>[];
  /** 相减。 */
  $subtract?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 相乘。 */
  $multiply?: readonly MongooseExpr<Doc>[];
  /** 相除。 */
  $divide?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 取余。 */
  $mod?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 绝对值。 */
  $abs?: MongooseExpr<Doc>;
  /** 向上取整。 */
  $ceil?: MongooseExpr<Doc>;
  /** 向下取整。 */
  $floor?: MongooseExpr<Doc>;
  /** 四舍五入。 */
  $round?: MongooseExpr<Doc> | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 平方根。 */
  $sqrt?: MongooseExpr<Doc>;
  /** 幂。 */
  $pow?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** e 的幂。 */
  $exp?: MongooseExpr<Doc>;
  /** 自然对数。 */
  $ln?: MongooseExpr<Doc>;
  /** 指定底的对数。 */
  $log?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 常用对数。 */
  $log10?: MongooseExpr<Doc>;
  /** 截断小数。 */
  $trunc?: MongooseExpr<Doc> | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 拼接字符串。 */
  $concat?: readonly MongooseExpr<Doc>[];
  /** 拼接数组。 */
  $concatArrays?: readonly MongooseExpr<Doc>[];
  /** 按分隔符拆分字符串。 */
  $split?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 按 Unicode 码点截取字符串。 */
  $substrCP?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** Unicode 码点长度。 */
  $strLenCP?: MongooseExpr<Doc>;
  /** 查找子串的码点下标。 */
  $indexOfCP?:
    | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>]
    | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>, MongooseExpr<Doc>]
    | readonly [
        MongooseExpr<Doc>,
        MongooseExpr<Doc>,
        MongooseExpr<Doc>,
        MongooseExpr<Doc>,
      ];
  /** 转小写。 */
  $toLower?: MongooseExpr<Doc>;
  /** 转大写。 */
  $toUpper?: MongooseExpr<Doc>;
  /** 去掉首尾字符。 */
  $trim?:
    | MongooseExpr<Doc>
    | {
        /** 输入字符串。 */
        input: MongooseExpr<Doc>;
        /** 要去掉的字符；省略时去掉空白。 */
        chars?: string;
      };
  /** 年份。 */
  $year?: MongooseExpr<Doc>;
  /** 月份。 */
  $month?: MongooseExpr<Doc>;
  /** 日。 */
  $dayOfMonth?: MongooseExpr<Doc>;
  /** 小时。 */
  $hour?: MongooseExpr<Doc>;
  /** 分钟。 */
  $minute?: MongooseExpr<Doc>;
  /** 秒。 */
  $second?: MongooseExpr<Doc>;
  /** 把日期格式化成字符串。 */
  $dateToString?: {
    /** 日期格式。 */
    format?: string;
    /** 日期表达式。 */
    date: MongooseExpr<Doc>;
    /** 时区。 */
    timezone?: string;
    /** 日期为 null 时的结果。 */
    onNull?: MongooseExpr<Doc>;
  };
  /** 数组第一个元素。 */
  $first?: MongooseExpr<Doc>;
  /** 数组最后一个元素。 */
  $last?: MongooseExpr<Doc>;
  /** 是否为数组。 */
  $isArray?: readonly [MongooseExpr<Doc>];
  /** 反转数组。 */
  $reverseArray?: MongooseExpr<Doc>;
  /** 截取数组。 */
  $slice?:
    | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>]
    | readonly [MongooseExpr<Doc>, MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 合并对象。 */
  $mergeObjects?: MongooseExpr<Doc> | readonly MongooseExpr<Doc>[];
  /** 对象转成 `{ k, v }` 数组。 */
  $objectToArray?: MongooseExpr<Doc>;
  /** `{ k, v }` 数组转成对象。 */
  $arrayToObject?: MongooseExpr<Doc>;
  /** 数组并集。 */
  $setUnion?: readonly MongooseExpr<Doc>[];
  /** 数组交集。 */
  $setIntersection?: readonly MongooseExpr<Doc>[];
  /** 数组差集。 */
  $setDifference?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 表达式的 BSON 类型。 */
  $type?: MongooseExpr<Doc>;
  /** 随机数。 */
  $rand?: Record<string, never>;
  /** 正则匹配。 */
  $regexMatch?: {
    /** 输入表达式。 */
    input: MongooseExpr<Doc>;
    /** 正则。 */
    regex: string | RegExp;
    /** 正则选项。 */
    options?: string;
  };
  /** 取数组指定下标的元素。 */
  $arrayElemAt?: readonly [MongooseExpr<Doc>, MongooseExpr<Doc>];
  /** 过滤数组。 */
  $filter?: {
    /** 输入数组。 */
    input: MongooseExpr<Doc>;
    /** 元素变量名。 */
    as?: string;
    /** 过滤条件。 */
    cond: MongooseExpr<Doc>;
    /** 最多返回条数。 */
    limit?: MongooseExpr<Doc>;
  };
  /** 映射数组。 */
  $map?: {
    /** 输入数组。 */
    input: MongooseExpr<Doc>;
    /** 元素变量名。 */
    as?: string;
    /** 映射表达式。 */
    in: MongooseExpr<Doc>;
  };
  /** 转成字符串。 */
  $toString?: MongooseExpr<Doc>;
  /** 转成整数。 */
  $toInt?: MongooseExpr<Doc>;
  /** 转成 double。 */
  $toDouble?: MongooseExpr<Doc>;
  /** 转成 Decimal128。 */
  $toDecimal?: MongooseExpr<Doc>;
  /** 转成日期。 */
  $toDate?: MongooseExpr<Doc>;
  /** 转成布尔值。 */
  $toBool?: MongooseExpr<Doc>;
  /** MongoDB 4.0 起可用。 */
  $toLong?: MongooseExpr<Doc>;
  /** MongoDB 4.0 起可用。 */
  $toObjectId?: MongooseExpr<Doc>;
  /** MongoDB 8.0 起可用。 */
  $toUUID?: MongooseExpr<Doc>;
  /** 数组长度。 */
  $size?: MongooseExpr<Doc>;
  /**
   * Queryable Encryption 前缀匹配。MongoDB 8.2 起可用。
   * 只用于已启用 Queryable Encryption 的加密字段。
   */
  $encStrStartsWith?: {
    /** 加密字段路径。 */
    input: ExprPath<Doc>;
    /** 前缀。 */
    prefix: string;
  };
  /**
   * Queryable Encryption 后缀匹配。MongoDB 8.2 起可用。
   * 只用于已启用 Queryable Encryption 的加密字段。
   */
  $encStrEndsWith?: {
    /** 加密字段路径。 */
    input: ExprPath<Doc>;
    /** 后缀。 */
    suffix: string;
  };
  /**
   * Queryable Encryption 子串匹配。MongoDB 8.2 起可用。
   * 只用于已启用 Queryable Encryption 的加密字段。
   */
  $encStrContains?: {
    /** 加密字段路径。 */
    input: ExprPath<Doc>;
    /** 子串。 */
    substring: string;
  };
  /**
   * Queryable Encryption 规范化等值。MongoDB 8.2 起可用。
   * 只用于已启用 Queryable Encryption 的加密字段。
   */
  $encStrNormalizedEq?: {
    /** 加密字段路径。 */
    input: ExprPath<Doc>;
    /** 规范化后比较的字符串。 */
    string: string;
  };
}

/** `$expr` 聚合表达式。字段路径必须落在当前模型上。 */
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
export type MongooseFilter<Doc, Regex extends boolean = true> = Expand<
  PathConditions<Doc, Regex> & {
    /** 全部条件都成立。 */
    $and?: readonly MongooseFilter<Doc, Regex>[];
    /** 至少一个条件成立。 */
    $or?: readonly MongooseFilter<Doc, Regex>[];
    /** 全部条件都不成立。 */
    $nor?: readonly MongooseFilter<Doc, Regex>[];
    /** 字符串形式早期即有；对象形式自 MongoDB 4.4 起可用。 */
    $comment?: string | Record<string, unknown>;
    /** MongoDB 2.6 起可用，需要 text 索引。 */
    $text?: {
      /** 全文检索词。 */
      $search: string;
      /** 检索语言。 */
      $language?: string;
      /** 是否区分大小写。 */
      $caseSensitive?: boolean;
      /** 是否区分变音符号。 */
      $diacriticSensitive?: boolean;
    };
    /** JavaScript 过滤。官方不建议用于新查询。 */
    $where?: string | ((this: Doc) => boolean);
    /** MongoDB 3.6 起可用。 */
    $expr?: MongooseExpr<Doc>;
    /** MongoDB 3.6 起可用。 */
    $jsonSchema?: Record<string, unknown>;
  }
>;

type CheckPrev = [never, 0, 1, 2, 3, 4, 5, 6, 7, 8];

/**
 * 检查 `$expr` / `$addFields` 表达式。
 * 未知 `$` 算子和参数形状不匹配时收成 `never`；不要在这里展开整棵 `MongooseExpr` 联合。
 */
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
    : [keyof Value] extends [never]
      ? Value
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
    : Value extends object
      ? IsLeaf<Value> extends true
        ? never
        : HasOperatorKey<Value> extends true
          ? CheckFieldOperators<Doc, Path, PathValue<Doc, Path>, Value, Depth>
          : never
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

type IsNever<T> = [T] extends [never] ? true : false;

type HasTrue<T> = [Extract<T, true>] extends [never] ? false : true;

type ContainsNeverMember<T, Depth extends readonly unknown[]> = Depth['length'] extends 8
  ? false
  : IsNever<T> extends true
    ? true
    : T extends FilterLeaf
      ? false
      : T extends ReadonlyMap<string, unknown>
        ? false
        : T extends (...args: never[]) => unknown
          ? false
          : T extends readonly unknown[]
            ? ContainsNever<T[number], [...Depth, 0]>
            : T extends object
              ? HasTrue<
                  {
                    [K in keyof T]-?: ContainsNever<T[K], [...Depth, 0]>;
                  }[keyof T]
                >
              : false;

type ContainsNever<T, Depth extends readonly unknown[] = []> =
  IsNever<T> extends true
    ? true
    : HasTrue<T extends infer U ? ContainsNeverMember<U, Depth> : never>;

/**
 * 单个条件校验失败时回退到期望类型，避免参数被收成 `never` 后看不到字段类型。
 */
export type ReportInvalid<Expected, Checked> =
  ContainsNever<Checked> extends true ? Expected : Checked;

/**
 * 单字段条件：schema 检查失败时回退到期望类型；
 * 仅 additional / record 失败时保持 `never`。
 */
export type ReportInvalidCondition<Expected, Checked, Additional> =
  ContainsNever<Additional> extends true
    ? ContainsNever<Checked> extends true
      ? Expected
      : Additional
    : ReportInvalid<Expected, Checked & Additional>;

type ReportInvalidFilterList<Doc, List> =
  IsNever<List> extends true
    ? MongooseFilter<Doc>['$and']
    : List extends readonly unknown[]
      ? {
          [I in keyof List as I extends `${number}` ? I : never]: NonNullable<
            List[I]
          > extends object
            ? ReportInvalidFilter<Doc, NonNullable<List[I]>>
            : MongooseFilter<Doc>;
        }
      : ReportInvalid<MongooseFilter<Doc>['$and'], List>;

type NestedFilterDoc<Doc, Path extends string> =
  Path extends DocumentPath<Doc>
    ? NestedDoc<PathValue<Doc, Path>> extends infer Nested
      ? [Nested] extends [never]
        ? NonNullable<PathValue<Doc, Path>> extends readonly (infer Elem)[]
          ? NestedDoc<Elem>
          : never
        : Nested
      : never
    : never;

type ReportInvalidKnown<Doc, Key, Checked> =
  IsNever<Checked> extends true
    ? Key extends keyof MongooseFilter<Doc>
      ? MongooseFilter<Doc>[Key]
      : never
    : Key extends DocumentPath<Doc>
      ? Checked extends readonly unknown[]
        ? Checked
        : Checked extends object
          ? IsLeaf<Checked> extends true
            ? Checked
            : HasOperatorKey<Checked> extends true
              ? Checked
              : NestedFilterDoc<Doc, Key> extends infer Nested
                ? [Nested] extends [never]
                  ? Checked
                  : ReportInvalidFilter<Nested, Checked>
                : Checked
          : Checked
      : Checked;

/**
 * 按键回退 filter 检查结果：已知字段整值失败时换成期望类型，未知字段保持 `never`。
 * 算子对象和 `$expr` 不能整份换成期望联合类型，否则交叉类型会把非法键从字面量里补回来。
 * 嵌套对象即使检查结果里没有 `never`，也要继续往下收未知键，否则 additional 检查会把多余键放回来。
 * 已通过检查的标量与数组直接保留检查结果，不再进入 `ReportInvalidKnown`：大模型上对每个键做路径判断会让 filter 补全到数百毫秒。
 */
type ReportInvalidEntry<Doc, Key, Value> = Key extends '$and' | '$or' | '$nor'
  ? ReportInvalidFilterList<Doc, Value>
  : [Value] extends [never]
    ? Key extends keyof MongooseFilter<Doc>
      ? MongooseFilter<Doc>[Key]
      : never
    : Value extends FilterLeaf | readonly unknown[]
      ? Value
      : ReportInvalidKnown<Doc, Key, Value>;

export type ReportInvalidFilter<Doc, Checked> = {
  [K in keyof Checked]: ReportInvalidEntry<Doc, K, Checked[K]>;
};

type ReportInvalidAdditionalList<Doc, Additional, Checked> =
  Additional extends readonly unknown[]
    ? {
        [
          I in keyof Additional as I extends `${number}` ? I : never
        ]: ReportInvalidAdditionalFilter<
          Doc,
          Additional[I],
          I extends keyof Checked ? Checked[I] : never
        >;
      }
    : Additional;

type ReportInvalidAdditionalKnown<Doc, Key, Additional, Checked> =
  IsNever<Additional> extends true
    ? IsNever<Checked> extends true
      ? Key extends keyof MongooseFilter<Doc>
        ? MongooseFilter<Doc>[Key]
        : never
      : never
    : Key extends DocumentPath<Doc>
      ? Additional extends readonly unknown[]
        ? Additional
        : Additional extends object
          ? IsLeaf<Additional> extends true
            ? Additional
            : HasOperatorKey<Additional> extends true
              ? Additional
              : NestedFilterDoc<Doc, Key> extends infer Nested
                ? [Nested] extends [never]
                  ? Additional
                  : ReportInvalidAdditionalFilter<Nested, Additional, Checked>
                : Additional
          : Additional
      : Additional;

/**
 * additional 检查失败时：若 schema 检查也失败，回退到字段期望类型；
 * 若只是 additional / record 值不合法，继续保持 `never`，避免被更宽的字段类型放过。
 */
export type ReportInvalidAdditionalFilter<Doc, Additional, Checked> = {
  [K in keyof Additional]: K extends '$and' | '$or' | '$nor'
    ? ReportInvalidAdditionalList<
        Doc,
        Additional[K],
        K extends keyof Checked ? Checked[K] : never
      >
    : K extends keyof MongooseFilter<Doc>
      ? ReportInvalidAdditionalKnown<
          Doc,
          K,
          Additional[K],
          K extends keyof Checked ? Checked[K] : never
        >
      : never;
};
