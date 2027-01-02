import type { mongo } from 'mongoose';
import type { DocumentPath, PathValue } from './paths';
import type {
  CheckExpr,
  CheckFilter,
  MongooseExpr,
  MongooseFilter,
  MongooseFilterHint,
  ReportInvalidAdditionalFilter,
  ReportInvalidFilter,
} from './filter';
import type { CheckAdditionalFilter } from './write';
import type {
  ApplyProjection,
  CheckProjection,
  CheckSort,
  MongooseProjection,
  MongooseSort,
} from './projection';

export type CheckExprFields<Doc, Fields> = {
  [K in keyof Fields]: CheckExpr<Doc, Fields[K]>;
};
/**
 * mongoose@9.13.6 的 pipeline 类型是 `PipelineStage[]`。
 *
 * 当时的实际表现：
 * - 阶段名可以补全（`$match` / `$project` / `$group` 等）
 * - `$match` 是 `QueryFilter<any>`，字段名和值都不检查
 * - `$project` / `$group` / `$addFields` 大量使用 `string`、`Record<string, ...>`、`any`
 * - `Expression` 联合类型末尾包含 `any`
 * - `Model.aggregate()` 默认 `R = any`，结果没有字段提示
 *
 * 原生驱动更松：`aggregate(pipeline?: Document[])`，连阶段名都不提示。
 * 官方在 NODE-5703 把严格 pipeline 标成远期目标。
 *
 * 本包对常用阶段和较新版本阶段做字段检查。Atlas / Search 专用阶段在类型注释里标明。
 * 未建模阶段走 `model.raw.aggregate`。
 * `$match` / `$addFields` / `$set` 的阶段外形不能直接写 `MongooseFilter` / `MongooseExpr`：`aggregate()` 的 `Stages` 约束会把它们展开到 TypeScript 6 的 TS2589。
 * 若后续官方给 `PipelineStage` 绑上文档泛型并收紧 `$match`，再对照收缩本文件。
 */

type PathExpr<Doc> = `$${DocumentPath<Doc>}`;

/** `$group` 累加器。 */
export type MongooseAccumulator<Doc> =
  /** 求和。 */
  | { $sum: 1 | number | PathExpr<Doc> }
  /** 平均值。 */
  | { $avg: PathExpr<Doc> }
  /** 最小值。 */
  | { $min: PathExpr<Doc> }
  /** 最大值。 */
  | { $max: PathExpr<Doc> }
  /** 组内第一个值。 */
  | { $first: PathExpr<Doc> }
  /** 组内最后一个值。 */
  | { $last: PathExpr<Doc> }
  /** 收集组内值。 */
  | { $push: PathExpr<Doc> | Record<string, PathExpr<Doc>> }
  /** 收集组内不重复值。 */
  | { $addToSet: PathExpr<Doc> }
  /** 统计组内文档数。 */
  | { $count: Record<string, never> };

/** `$group` 的 `_id`。 */
export type MongooseGroupId<Doc> =
  PathExpr<Doc> | null | { [key: string]: PathExpr<Doc> };

/** `$group` 阶段。必须带 `_id`。 */
export type MongooseGroup<Doc> = {
  /** 分组键。 */
  _id: MongooseGroupId<Doc>;
} & {
  [key: string]: MongooseAccumulator<Doc> | MongooseGroupId<Doc>;
};

type CheckGroupId<Doc, Id> = Id extends null
  ? null
  : Id extends PathExpr<Doc>
    ? Id
    : Id extends object
      ? {
          [K in keyof Id]: Id[K] extends PathExpr<Doc> ? Id[K] : never;
        }
      : never;

type CheckAccumulator<Doc, Acc> = Acc extends MongooseAccumulator<Doc> ? Acc : never;

/** `$group` 必须带 `_id`，其余字段只能是累加器，不能写裸路径。 */
export type CheckGroup<Doc, Group> = Group extends { _id: unknown }
  ? {
      [K in keyof Group]: K extends '_id'
        ? CheckGroupId<Doc, Group[K]>
        : CheckAccumulator<Doc, Group[K]>;
    }
  : never;

type GroupNumericValue<Value> =
  NonNullable<Value> extends infer Numeric
    ? Numeric extends mongo.Decimal128
      ? mongo.Decimal128
      : number
    : number;

type GroupSumValue<Value> =
  GroupNumericValue<Value> extends infer Numeric
    ? Numeric extends mongo.Decimal128
      ? mongo.Decimal128 | 0
      : Numeric
    : number;

/** `$lookup` 选项。 */
export type MongooseLookup<Doc = Record<string, unknown>> = {
  /** 对方集合名。 */
  from: string;
  /** 结果写入的字段名。 */
  as: string;
  /** 当前文档用于关联的路径。 */
  localField?: DocumentPath<Doc>;
  /** 对方集合用于关联的字段。 */
  foreignField?: string;
  /** 传给子 pipeline 的变量。 */
  let?: Record<string, string>;
  /** 对方集合字段未知，子 pipeline 只检查阶段名。 */
  pipeline?: readonly MongoosePipelineStage<Record<string, unknown>>[];
};

/** 未建模阶段的松散外形。 */
export type MongooseLooseStage = {
  [key: string]: unknown;
};

/**
 * `$search` 查询体。
 * Atlas 可用；MongoDB 8.2 起自管 Community / Enterprise 也可用。
 */
type MongooseSearchPathSpec<Doc> =
  DocumentPath<Doc> | '*' | { value: DocumentPath<Doc> | '*'; multi?: string };

/** Search 路径。 */
export type MongooseSearchPath<Doc> =
  MongooseSearchPathSpec<Doc> | readonly MongooseSearchPathSpec<Doc>[];

/** Search 常用算子。 */
export type MongooseSearchOperator<Doc> = {
  /** 检索词。 */
  query?: string | readonly string[];
  /** 检索路径。 */
  path?: MongooseSearchPath<Doc>;
  /** 比较值。 */
  value?: unknown;
  /** 模糊匹配选项。 */
  fuzzy?: Record<string, unknown>;
  /** 得分选项。 */
  score?: Record<string, unknown>;
};

/**
 * `$search` 查询体。
 * Atlas 可用；MongoDB 8.2 起自管 Community / Enterprise 也可用。
 * 常用算子按字段路径检查；其余 Search 算子仍接受对象，避免把整门 Search 语言一次性建模。
 */
export type MongooseSearch<Doc = Record<string, unknown>> = {
  /** Search 索引名。 */
  index?: string;
  /** 高亮选项。 */
  highlight?: {
    /** 高亮路径。 */
    path: MongooseSearchPath<Doc>;
    /** 最多检查的字符数。 */
    maxCharsToExamine?: number;
    /** 最多返回的高亮片段数。 */
    maxNumPassages?: number;
  };
  /** 计数选项。 */
  count?: Record<string, unknown>;
  /** 是否返回存储的源文档。 */
  returnStoredSource?: boolean;
  /** 是否返回得分明细。 */
  scoreDetails?: boolean;
  /** 从该 token 之后继续搜。 */
  searchAfter?: string;
  /** 从该 token 之前继续搜。 */
  searchBefore?: string;
  /** Search 排序。 */
  sort?: Record<string, unknown>;
  /** 全文检索。 */
  text?: MongooseSearchOperator<Doc>;
  /** 等值检索。 */
  equals?: MongooseSearchOperator<Doc>;
  /** 自动完成。 */
  autocomplete?: MongooseSearchOperator<Doc>;
  /** 通配符检索。 */
  wildcard?: MongooseSearchOperator<Doc>;
  /** 正则检索。 */
  regex?: MongooseSearchOperator<Doc>;
  /** 短语检索。 */
  phrase?: MongooseSearchOperator<Doc>;
  /** 范围检索。 */
  range?: MongooseSearchOperator<Doc> & {
    /** 大于。 */
    gt?: unknown;
    /** 大于等于。 */
    gte?: unknown;
    /** 小于。 */
    lt?: unknown;
    /** 小于等于。 */
    lte?: unknown;
  };
  /** 字段存在。 */
  exists?: {
    /** 要检查是否存在的路径。 */
    path: MongooseSearchPath<Doc>;
  };
  /** 组合检索。 */
  compound?: {
    /** 必须满足的子句。 */
    must?: readonly MongooseSearch<Doc>[];
    /** 必须不满足的子句。 */
    mustNot?: readonly MongooseSearch<Doc>[];
    /** 可选加分的子句。 */
    should?: readonly MongooseSearch<Doc>[];
    /** 过滤子句，不影响得分。 */
    filter?: readonly MongooseSearch<Doc>[];
    /** `should` 至少命中几条。 */
    minimumShouldMatch?: number;
  };
  [operator: string]: unknown;
};

/**
 * `$vectorSearch`。
 * Atlas 自 MongoDB 6.0.11 起可用；MongoDB 8.2 起自管部署也可用。
 */
export type MongooseVectorSearch<Doc> = {
  /** 向量索引名。 */
  index: string;
  /** 向量字段路径。 */
  path: DocumentPath<Doc>;
  /** 候选数量。 */
  numCandidates?: number;
  /** 返回条数。 */
  limit: number;
  /** 是否精确检索。 */
  exact?: boolean;
  /** 预过滤条件。 */
  filter?: MongooseFilter<Doc>;
} & (
  | {
      /** 查询向量。 */
      queryVector: readonly number[];
      query?: never;
      model?: never;
    }
  | {
      /** 查询文本。 */
      query: { text: string };
      queryVector?: never;
      /** 嵌入模型名。 */
      model?: string;
    }
);

/** `$rankFusion`。MongoDB 8.0 起可用。 */
export type MongooseRankFusion<Doc> = {
  /** 融合输入。 */
  input: {
    /** 具名子 pipeline。 */
    pipelines: {
      [name: string]: readonly MongoosePipelineStage<Doc>[];
    };
  };
  /** 融合方式。 */
  combination?: {
    /** 各子 pipeline 权重。 */
    weights?: { [name: string]: number };
  };
  /** 是否返回得分明细。 */
  scoreDetails?: boolean;
};

/** `$scoreFusion`。MongoDB 8.3 起可用。 */
export type MongooseScoreFusion<Doc> = {
  /** 融合输入。 */
  input: {
    /** 具名子 pipeline。 */
    pipelines: {
      [name: string]: readonly MongoosePipelineStage<Doc>[];
    };
    /** 得分归一化方式。 */
    normalization?: 'none' | 'sigmoid' | 'minMaxScaler';
  };
  /** 融合方式。 */
  combination?: {
    /** 各子 pipeline 权重。 */
    weights?: { [name: string]: number };
    /** 得分合并方式。 */
    method?: 'avg' | 'expression';
    /** 自定义合并表达式。 */
    expression?: MongooseExpr<Doc> | Record<string, unknown>;
  };
  /** 是否返回得分明细。 */
  scoreDetails?: boolean;
};

/**
 * `$rerank`。
 * Atlas 专用，MongoDB 9.0 起可用；自管部署不可用。
 */
export type MongooseRerank<Doc> = {
  /** 重排查询文本。 */
  query: { text: string };
  /** 用于重排的文本路径。 */
  path: DocumentPath<Doc>;
  /** 参与重排的文档数。 */
  numDocsToRerank: number;
  /** 重排模型名。 */
  model: string;
};

/** `$geoNear` 选项。 */
export type MongooseGeoNear<Doc> = {
  /** 查询点。 */
  near: Record<string, unknown> | readonly [number, number];
  /** 写入距离的字段名。 */
  distanceField: string;
  /** 是否按球面距离。 */
  spherical?: boolean;
  /** 最大距离。 */
  maxDistance?: number;
  /** 最小距离。 */
  minDistance?: number;
  /** 附加过滤条件。 */
  query?: MongooseFilter<Doc>;
  /** 距离乘数。 */
  distanceMultiplier?: number;
  /** 写入匹配坐标的字段名。 */
  includeLocs?: string;
  /** 使用的地理索引。 */
  key?: string;
};

/** `$graphLookup` 选项。 */
export type MongooseGraphLookup<Doc = Record<string, unknown>> = {
  /** 对方集合名。 */
  from: string;
  /** 递归起点。 */
  startWith: MongooseExpr<Doc>;
  /** 当前集合用于连接的字段。 */
  connectFromField: string;
  /** 对方集合用于连接的字段。 */
  connectToField: string;
  /** 结果写入的字段名。 */
  as: string;
  /** 最大递归深度。 */
  maxDepth?: number;
  /** 写入深度的字段名。 */
  depthField?: string;
  /** 递归过程中的附加过滤。 */
  restrictSearchWithMatch?: Record<string, unknown>;
};

/** `$merge` 选项。MongoDB 4.2 起可用。 */
export type MongooseMerge =
  | string
  | {
      /** 目标集合。 */
      into: string | { db: string; coll: string };
      /** 匹配字段。 */
      on?: string | readonly string[];
      /** 匹配时的处理。 */
      whenMatched?:
        | 'replace'
        | 'keepExisting'
        | 'merge'
        | 'fail'
        | readonly Record<string, unknown>[];
      /** 未匹配时的处理。 */
      whenNotMatched?: 'insert' | 'discard' | 'fail';
    };

/** `$out` 目标集合。 */
export type MongooseOut = string | { db: string; coll: string };

/** `$listSessions` 选项。 */
export type MongooseListSessions =
  | {
      /** 列出指定用户的会话。 */
      users?: readonly { user: string; db: string }[];
      allUsers?: never;
    }
  | {
      /** 列出全部用户的会话。 */
      allUsers: true;
      users?: never;
    }
  | Record<string, never>;

/** `$unionWith` 选项。 */
export type MongooseUnionWith<_Doc = Record<string, unknown>> =
  | string
  | {
      /** 对方集合名。 */
      coll: string;
      /** 对方集合字段未知，子 pipeline 只检查阶段名。 */
      pipeline?: readonly MongoosePipelineStage<Record<string, unknown>>[];
    }
  | {
      /** 对方集合名。 */
      coll?: string;
      /** 对方集合字段未知，子 pipeline 只检查阶段名。 */
      pipeline: readonly MongoosePipelineStage<Record<string, unknown>>[];
    };

/** `$facet` 子 pipeline 表。 */
export type MongooseFacet<Doc> = {
  [name: string]: readonly MongoosePipelineStage<Doc>[];
};

/** `$setWindowFields` 选项。MongoDB 5.0 起可用。 */
export type MongooseSetWindowFields<Doc> = {
  /** 分区表达式。 */
  partitionBy?: PathExpr<Doc> | MongooseExpr<Doc>;
  /** 窗口内排序。 */
  sortBy?: MongooseSort<Doc>;
  /** 输出字段。 */
  output: {
    [field: string]: {
      [operator: string]: unknown;
      /** 窗口范围。 */
      window?: Record<string, unknown>;
    };
  };
};

/** `$addFields` / `$set` 只提示已有路径名；表达式是否合法由 `CheckExprFields` 检查。 */
type AddFieldsHint<Doc> = {
  [P in DocumentPath<Doc>]?: unknown;
};

/**
 * `$addFields` / `$set` 的阶段外形。
 * 值类型不要写成 `MongooseExpr`：`aggregate()` 的 `Stages` 约束会把它展开到 TypeScript 6 的 TS2589。
 * 表达式合法性由 `CheckExprFields` 检查。
 */
export type MongooseAddFields<Doc> = AddFieldsHint<Doc> & {
  [field: string]: unknown;
};

/** `$bucket` 选项。 */
export type MongooseBucket<Doc> = {
  /** 分组表达式。 */
  groupBy: MongooseExpr<Doc> | PathExpr<Doc>;
  /** 分桶边界。 */
  boundaries: readonly unknown[];
  /** 落在边界外时的桶名。 */
  default?: unknown;
  /** 桶内累加输出。 */
  output?: MongooseAddFields<Doc>;
};

/** `$bucketAuto` 选项。 */
export type MongooseBucketAuto<Doc> = {
  /** 分组表达式。 */
  groupBy: MongooseExpr<Doc> | PathExpr<Doc>;
  /** 桶数量。 */
  buckets: number;
  /** 桶内累加输出。 */
  output?: MongooseAddFields<Doc>;
  /** 自动分桶粒度。 */
  granularity?: string;
};

/** MongoDB 5.1 起可用。 */
export type MongooseDensify<Doc> = {
  /** 要补齐的字段。 */
  field: DocumentPath<Doc>;
  /** 分区字段。 */
  partitionByFields?: readonly DocumentPath<Doc>[];
  /** 补齐范围。 */
  range: {
    /** 步长。 */
    step: number;
    /** 补齐边界。 */
    bounds: 'full' | 'partition' | readonly unknown[];
    /** 日期步长单位。 */
    unit?: string;
  };
};

/** MongoDB 5.3 起可用。 */
export type MongooseFill<Doc> = {
  /** 分区表达式。 */
  partitionBy?: PathExpr<Doc> | MongooseExpr<Doc>;
  /** 分区字段。 */
  partitionByFields?: readonly DocumentPath<Doc>[];
  /** 填充前排序。 */
  sortBy?: MongooseSort<Doc>;
  /** 要填充的字段。 */
  output: {
    [P in DocumentPath<Doc>]?:
      | {
          /** 直接填入的值。 */
          value: unknown;
        }
      | {
          /** 填充方法：线性插值或沿用上一个非空值。 */
          method: 'linear' | 'locf';
        };
  };
};

/** 聚合阶段。只接受当前模型路径。 */
export type MongoosePipelineStage<Doc> =
  | {
      /**
       * 阶段外形只要求对象；字段和算子由 `CheckPipeline` 检查。
       * 不要在这里写 `MongooseFilter`：`aggregate()` 的 `Stages` 约束会把它展开到 TS2589。
       */
      $match: object;
    }
  /** 投影字段。 */
  | { $project: MongooseProjection<Doc> | Record<string, unknown> }
  /** 排序。 */
  | { $sort: MongooseSort<Doc> }
  /** 限制条数。 */
  | { $limit: number }
  /** 跳过条数。 */
  | { $skip: number }
  /** 统计文档数，并写入指定字段。 */
  | { $count: string }
  /** 列出会话。 */
  | { $listSessions: MongooseListSessions }
  /** 删除字段。 */
  | { $unset: DocumentPath<Doc> | readonly DocumentPath<Doc>[] }
  /** 追加或覆盖字段。 */
  | { $addFields: MongooseAddFields<Doc> }
  /** 设置字段，与 `$addFields` 相同。 */
  | { $set: MongooseAddFields<Doc> }
  /** 随机抽样。 */
  | { $sample: { /** 抽取条数。 */ size: number } }
  /** 展开数组字段。 */
  | {
      $unwind:
        | PathExpr<Doc>
        | {
            /** 要展开的数组路径。 */
            path: PathExpr<Doc>;
            /** 写入数组下标的字段名。 */
            includeArrayIndex?: string;
            /** 空数组或缺失时是否保留文档。 */
            preserveNullAndEmptyArrays?: boolean;
          };
    }
  /** 分组。 */
  | { $group: MongooseGroup<Doc> }
  /** 关联集合。 */
  | { $lookup: MongooseLookup<Doc> }
  /** 替换根文档。 */
  | {
      $replaceRoot: {
        /** 新的根文档。 */
        newRoot: PathExpr<Doc> | Record<string, unknown>;
      };
    }
  /** 用指定文档替换根文档。 */
  | { $replaceWith: PathExpr<Doc> | Record<string, unknown> }
  /** 按边界分桶。 */
  | { $bucket: MongooseBucket<Doc> }
  /** 自动分桶。 */
  | { $bucketAuto: MongooseBucketAuto<Doc> }
  /** 按出现次数排序。 */
  | { $sortByCount: PathExpr<Doc> | Record<string, unknown> }
  /** 并行子 pipeline。 */
  | { $facet: MongooseFacet<Doc> }
  /** 合并另一个集合。 */
  | { $unionWith: MongooseUnionWith<Doc> }
  /** 递归关联。 */
  | { $graphLookup: MongooseGraphLookup<Doc> }
  /** 地理邻近查询。 */
  | { $geoNear: MongooseGeoNear<Doc> }
  /** 按表达式裁剪文档。 */
  | { $redact: MongooseExpr<Doc> }
  /** MongoDB 4.2 起可用。 */
  | { $merge: MongooseMerge }
  /** 把结果写入集合。 */
  | { $out: MongooseOut }
  /** MongoDB 5.0 起可用。 */
  | { $setWindowFields: MongooseSetWindowFields<Doc> }
  /** MongoDB 5.1 起可用。 */
  | { $densify: MongooseDensify<Doc> }
  /** MongoDB 5.1 起可用。通常用于 `db.aggregate()`。 */
  | { $documents: readonly Record<string, unknown>[] }
  /** MongoDB 5.3 起可用。 */
  | { $fill: MongooseFill<Doc> }
  /** MongoDB 3.6 起可用。必须是 pipeline 第一阶段。 */
  | { $changeStream: Record<string, unknown> }
  /** MongoDB 6.0.9 起可用。只能作为 `$changeStream` pipeline 的最后阶段。 */
  | { $changeStreamSplitLargeEvent: Record<string, never> | Record<string, unknown> }
  /**
   * `$search`。
   * Atlas 可用；MongoDB 8.2 起自管 Community / Enterprise 也可用。
   */
  | { $search: MongooseSearch<Doc> }
  /**
   * `$searchMeta`。
   * Atlas 可用；MongoDB 8.2 起自管 Community / Enterprise 也可用。
   */
  | { $searchMeta: MongooseSearch<Doc> }
  /**
   * `$vectorSearch`。
   * Atlas 自 MongoDB 6.0.11 起可用；MongoDB 8.2 起自管部署也可用。
   */
  | { $vectorSearch: MongooseVectorSearch<Doc> }
  /** `$rankFusion`。MongoDB 8.0 起可用。 */
  | { $rankFusion: MongooseRankFusion<Doc> }
  /** `$scoreFusion`。MongoDB 8.3 起可用。 */
  | { $scoreFusion: MongooseScoreFusion<Doc> }
  /**
   * `$rerank`。
   * Atlas 专用，MongoDB 9.0 起可用；自管部署不可用。
   */
  | { $rerank: MongooseRerank<Doc> }
  /** `$score`。配合 `$scoreFusion` 使用，MongoDB 8.3 起可用。 */
  | { $score: Record<string, unknown> }
  /** 集合统计。 */
  | { $collStats: Record<string, unknown> }
  /** 索引统计。 */
  | { $indexStats: Record<string, never> | Record<string, unknown> }
  /** 计划缓存统计。 */
  | { $planCacheStats: Record<string, never> | Record<string, unknown> }
  /**
   * `$listSearchIndexes`。
   * Atlas / MongoDB Search 索引元数据。
   */
  | { $listSearchIndexes: Record<string, unknown> | string }
  /** `$querySettings`。MongoDB 8.0 起可用。 */
  | { $querySettings: Record<string, unknown> }
  /** `$queryStats`。MongoDB 6.0.7 / 7.1 起可用，输出格式不保证稳定。 */
  | { $queryStats: Record<string, unknown> };

type ProjectionFlag = 0 | 1 | boolean;

type IsQueryProjectValue<Value> = Value extends ProjectionFlag
  ? true
  : Value extends { $slice: unknown } | { $elemMatch: unknown } | { $meta: string }
    ? true
    : Value extends object
      ? [keyof Value & `$${string}`] extends [never]
        ? true
        : false
      : false;

type HasAggregateExprProject<Proj> = {
  [K in keyof Proj]: true extends IsQueryProjectValue<Proj[K]> ? never : K;
}[keyof Proj] extends never
  ? false
  : true;

type InferExprOp<Expr> = Expr extends
  | { $concat: unknown }
  | { $toLower: unknown }
  | { $toUpper: unknown }
  | { $toString: unknown }
  | { $trim: unknown }
  | { $substrBytes: unknown }
  | { $substrCP: unknown }
  ? string
  : Expr extends
        | { $add: unknown }
        | { $subtract: unknown }
        | { $multiply: unknown }
        | { $divide: unknown }
        | { $mod: unknown }
        | { $abs: unknown }
        | { $ceil: unknown }
        | { $floor: unknown }
        | { $round: unknown }
        | { $sqrt: unknown }
        | { $pow: unknown }
        | { $exp: unknown }
        | { $ln: unknown }
        | { $log: unknown }
        | { $log10: unknown }
        | { $strLenBytes: unknown }
        | { $strLenCP: unknown }
        | { $size: unknown }
        | { $indexOfBytes: unknown }
        | { $indexOfCP: unknown }
    ? number
    : Expr extends
          | { $eq: unknown }
          | { $ne: unknown }
          | { $gt: unknown }
          | { $gte: unknown }
          | { $lt: unknown }
          | { $lte: unknown }
          | { $and: unknown }
          | { $or: unknown }
          | { $not: unknown }
          | { $in: unknown }
      ? boolean
      : unknown;

type InferExpr<Doc, Expr> = Expr extends `$${infer Path}`
  ? Path extends DocumentPath<Doc>
    ? PathValue<Doc, Path>
    : unknown
  : Expr extends string | number | boolean | null
    ? Expr
    : Expr extends readonly unknown[]
      ? { [K in keyof Expr]: InferExpr<Doc, Expr[K]> }
      : Expr extends object
        ? [keyof Expr & `$${string}`] extends [never]
          ? { [K in keyof Expr]: InferExpr<Doc, Expr[K]> }
          : InferExprOp<Expr>
        : unknown;

type QueryProjectSubset<Proj> = {
  [K in keyof Proj as true extends IsQueryProjectValue<Proj[K]> ? K : never]: Proj[K];
};

type HasQueryProjectKeys<Proj> = [keyof QueryProjectSubset<Proj>] extends [never]
  ? false
  : true;

type AggregateComputedFields<Doc, Proj> = {
  [
    K in keyof Proj as true extends IsQueryProjectValue<Proj[K]> ? never : K & string
  ]: InferExpr<Doc, Proj[K]>;
};

type ApplyExprProject<Doc, Proj> = (HasQueryProjectKeys<Proj> extends true
  ? ApplyProjection<Doc, QueryProjectSubset<Proj>>
  : AggregateComputedFields<Doc, Proj> &
      (Proj extends { _id: 0 | false }
        ? unknown
        : '_id' extends keyof Doc
          ? Pick<Doc, '_id'>
          : unknown)) &
  AggregateComputedFields<Doc, Proj>;

type ApplyProject<Doc, Proj> =
  HasAggregateExprProject<Proj> extends true
    ? ApplyExprProject<Doc, Proj>
    : ApplyProjection<Doc, Proj>;

/** 聚合 `$project`。可写包含/排除标记或表达式。 */
export type MongooseAggregateProjection<Doc> = {
  [K in keyof MongooseProjection<Doc> | (string & {})]?:
    | MongooseProjection<Doc>[K & keyof MongooseProjection<Doc>]
    | MongooseExpr<Doc>
    | PathValue<Doc, DocumentPath<Doc>>;
};

export type CheckAggregateProjection<Doc, Proj> = {
  [K in keyof Proj]: Proj[K] extends ProjectionFlag
    ? K extends DocumentPath<Doc> | '_id'
      ? Proj[K]
      : never
    : K extends DocumentPath<Doc>
      ? true extends IsQueryProjectValue<Proj[K]>
        ? CheckProjection<Doc, { [P in K]: Proj[K] }>[K &
            keyof CheckProjection<Doc, { [P in K]: Proj[K] }>]
        : CheckExpr<Doc, Proj[K]>
      : CheckExpr<Doc, Proj[K]>;
};

type UnwindPath<Stage> = Stage extends { $unwind: infer Spec }
  ? Spec extends `$${infer Path}`
    ? Path
    : Spec extends { path: `$${infer Path}` }
      ? Path
      : never
  : never;

type UnwindIndex<Stage> = Stage extends { $unwind: { includeArrayIndex: infer Idx } }
  ? Idx extends string
    ? Idx
    : never
  : never;

type SetPathValue<Current, Rest extends string, Value> =
  NonNullable<Current> extends readonly (infer Item)[]
    ? SetDocumentPath<Item, Rest, Value>[] | Extract<Current, null | undefined>
    : | SetDocumentPath<NonNullable<Current>, Rest, Value>
      | Extract<Current, null | undefined>;

type SetDocumentPath<
  Doc,
  Path extends string,
  Value,
> = Path extends `${infer Head}.${infer Rest}`
  ? Head extends keyof Doc
    ? { [K in keyof Doc]: K extends Head ? SetPathValue<Doc[K], Rest, Value> : Doc[K] }
    : Doc
  : Path extends keyof Doc
    ? { [K in keyof Doc]: K extends Path ? Value : Doc[K] }
    : Doc;

type UnwindPreserveEmpty<Stage> = Stage extends {
  $unwind: { preserveNullAndEmptyArrays: infer Flag };
}
  ? Flag extends unknown
    ? [Flag] extends [true]
      ? true
      : [Flag] extends [false | undefined]
        ? false
        : boolean
    : never
  : false;

type UnwindValue<Doc, Path extends string, Preserve extends boolean> =
  PathValue<Doc, Path> extends infer Current
    ? NonNullable<Current> extends readonly (infer Item)[]
      ? Preserve extends unknown
        ? Preserve extends true
          ? Item | null | undefined
          : Item
        : never
      : Current
    : never;

type UnwindIndexValue<Preserve extends boolean> = Preserve extends unknown
  ? Preserve extends true
    ? number | null
    : number
  : never;

type ApplyUnwind<Doc, Stage> =
  UnwindPath<Stage> extends infer Path extends string
    ? SetDocumentPath<Doc, Path, UnwindValue<Doc, Path, UnwindPreserveEmpty<Stage>>> &
        (UnwindIndex<Stage> extends infer Idx extends string
          ? {
              [K in Idx]: UnwindIndexValue<UnwindPreserveEmpty<Stage>>;
            }
          : {})
    : Doc;

type ApplyCount<Stage> = Stage extends { $count: infer Name extends string }
  ? { [K in Name]: number }
  : never;

type ApplyGroup<Doc, Stage> = Stage extends { $group: infer Group }
  ? {
      _id: Group extends { _id: infer Id }
        ? Id extends null
          ? null
          : Id extends `$${infer Path}`
            ? PathValue<Doc, Path>
            : Id extends object
              ? InferExpr<Doc, Id>
              : unknown
        : unknown;
    } & {
      [K in Exclude<keyof Group, '_id'>]: Group[K] extends { $sum: infer Sum }
        ? Sum extends `$${infer Path}`
          ? GroupSumValue<PathValue<Doc, Path>>
          : number
        : Group[K] extends { $avg: infer Avg }
          ? Avg extends `$${infer Path}`
            ? GroupNumericValue<PathValue<Doc, Path>> | null
            : number | null
          : Group[K] extends { $count: unknown }
            ? number
            : Group[K] extends { $push: infer Expr }
              ? Expr extends `$${infer Path}`
                ? PathValue<Doc, Path>[]
                : unknown[]
              : Group[K] extends { $addToSet: infer Expr }
                ? Expr extends `$${infer Path}`
                  ? PathValue<Doc, Path>[]
                  : unknown[]
                : Group[K] extends { $first: `$${infer Path}` }
                  ? PathValue<Doc, Path>
                  : Group[K] extends { $last: `$${infer Path}` }
                    ? PathValue<Doc, Path>
                    : Group[K] extends { $min: `$${infer Path}` }
                      ? PathValue<Doc, Path> | null
                      : Group[K] extends { $max: `$${infer Path}` }
                        ? PathValue<Doc, Path> | null
                        : unknown;
    }
  : never;

type ApplyLookup<Doc, Stage> = Stage extends { $lookup: { as: infer As extends string } }
  ? Doc & { [K in As]: unknown[] }
  : Doc;

type ApplyGraphLookup<Doc, Stage> = Stage extends {
  $graphLookup: { as: infer As extends string };
}
  ? Doc & { [K in As]: unknown[] }
  : Doc;

type ApplyAddFields<Doc, Stage> = Stage extends { $addFields: infer Fields }
  ? Omit<Doc, keyof Fields & string> & {
      [K in keyof Fields]: InferExpr<Doc, Fields[K]>;
    }
  : Stage extends { $set: infer Fields }
    ? Omit<Doc, keyof Fields & string> & {
        [K in keyof Fields]: InferExpr<Doc, Fields[K]>;
      }
    : Doc;

type ApplyWindowFields<Doc, Stage> = Stage extends {
  $setWindowFields: { output: infer Out };
}
  ? Doc & { [K in keyof Out]: unknown }
  : Doc;

type ApplyFill<Doc, Stage> = Stage extends { $fill: { output: infer Out } }
  ? Doc & { [K in keyof Out & keyof Doc]: Doc[K] }
  : Doc;

/** `$collStats` 结果。 */
export type MongooseCollStats = {
  /** 命名空间。 */
  ns?: string;
  /** 文档数。 */
  count?: number;
  /** 集合大小。 */
  size?: number;
  /** 平均文档大小。 */
  avgObjSize?: number;
  /** 存储大小。 */
  storageSize?: number;
} & Record<string, unknown>;

/** `$indexStats` 结果。 */
export type MongooseIndexStats = {
  /** 索引名。 */
  name?: string;
  /** 索引键。 */
  key?: Record<string, unknown>;
  /** 主机。 */
  host?: string;
  /** 访问统计。 */
  accesses?: { ops?: number; since?: Date };
} & Record<string, unknown>;

/** `$queryStats` 结果。输出格式不保证稳定。 */
export type MongooseQueryStats = Record<string, unknown>;

/** `$querySettings` 结果。 */
export type MongooseQuerySettings = Record<string, unknown>;

/** Search 索引信息。 */
export type MongooseSearchIndexInfo = {
  /** 索引 id。 */
  id?: string;
  /** 索引名。 */
  name?: string;
  /** 索引类型。 */
  type?: string;
  /** 索引状态。 */
  status?: string;
  /** 是否可查询。 */
  queryable?: boolean;
} & Record<string, unknown>;

/** `$changeStream` 事件。MongoDB 3.6 起可用。 */
export type MongooseChangeStreamEvent<Doc> = {
  /** 事件 id。 */
  _id: unknown;
  /** 操作类型。 */
  operationType: string;
  /** 变更后的完整文档。 */
  fullDocument?: Doc;
  /** 变更前的完整文档。 */
  fullDocumentBeforeChange?: Doc;
  /** 命名空间。 */
  ns?: { db: string; coll: string };
  /** 重命名后的命名空间。 */
  to?: { db: string; coll: string };
  /** 文档主键。 */
  documentKey?: { _id: unknown };
  /** 更新说明。 */
  updateDescription?: {
    /** 更新的字段。 */
    updatedFields?: Record<string, unknown>;
    /** 删除的字段。 */
    removedFields?: string[];
    /** 被截断的数组。 */
    truncatedArrays?: readonly {
      /** 被截断的字段。 */
      field: string;
      /** 截断后的长度。 */
      newSize: number;
    }[];
  };
  /** 集群时间。 */
  clusterTime?: unknown;
  /** 事务号。 */
  txnNumber?: number;
  /** 会话 id。 */
  lsid?: Record<string, unknown>;
  /** 墙钟时间。 */
  wallTime?: Date;
};

type UnsetPathValue<Current, Rest extends string> =
  NonNullable<Current> extends readonly (infer Item)[]
    ? UnsetDocumentPath<Item, Rest>[] | Extract<Current, null | undefined>
    : UnsetDocumentPath<NonNullable<Current>, Rest> | Extract<Current, null | undefined>;

type UnsetDocumentPath<
  Doc,
  Path extends string,
> = Path extends `${infer Head}.${infer Rest}`
  ? Head extends keyof Doc
    ? { [K in keyof Doc]: K extends Head ? UnsetPathValue<Doc[K], Rest> : Doc[K] }
    : Doc
  : Omit<Doc, Path & keyof Doc>;

type ApplyUnsetList<Doc, Keys> = Keys extends readonly [infer First, ...infer Rest]
  ? ApplyUnsetList<First extends string ? UnsetDocumentPath<Doc, First> : Doc, Rest>
  : Doc;

type ApplyUnset<Doc, Stage> = Stage extends { $unset: infer Spec }
  ? Spec extends string
    ? UnsetDocumentPath<Doc, Spec>
    : Spec extends readonly unknown[]
      ? ApplyUnsetList<Doc, Spec>
      : Doc
  : Doc;

type ApplyReplaceRoot<Doc, Root> = Root extends `$${infer Path}`
  ? PathValue<Doc, Path>
  : InferExpr<Doc, Root>;

type ApplyReplace<Doc, Stage> = Stage extends { $replaceRoot: { newRoot: infer Root } }
  ? ApplyReplaceRoot<Doc, Root>
  : Stage extends { $replaceWith: infer Root }
    ? ApplyReplaceRoot<Doc, Root>
    : never;

type ApplyFacet<Doc, Stage> = Stage extends { $facet: infer Facets }
  ? {
      [K in keyof Facets]: Facets[K] extends readonly unknown[]
        ? ApplyPipeline<Doc, Facets[K]>[]
        : never;
    }
  : never;

type ApplyBucket = { _id: unknown; count?: number } & Record<string, unknown>;

type ApplySearchMeta = {
  count?: { lowerBound?: number; total?: number };
  facet?: Record<string, unknown>;
} & Record<string, unknown>;

/** 单个阶段作用后的文档形状。 */
export type ApplyStage<Doc, Stage> = Stage extends { $project: infer Proj }
  ? ApplyProject<Doc, Proj>
  : Stage extends { $unwind: unknown }
    ? ApplyUnwind<Doc, Stage>
    : Stage extends { $count: string }
      ? ApplyCount<Stage>
      : Stage extends { $group: unknown }
        ? ApplyGroup<Doc, Stage>
        : Stage extends { $lookup: unknown }
          ? ApplyLookup<Doc, Stage>
          : Stage extends { $graphLookup: unknown }
            ? ApplyGraphLookup<Doc, Stage>
            : Stage extends { $addFields: unknown } | { $set: unknown }
              ? ApplyAddFields<Doc, Stage>
              : Stage extends { $unset: unknown }
                ? ApplyUnset<Doc, Stage>
                : Stage extends { $replaceRoot: unknown } | { $replaceWith: unknown }
                  ? ApplyReplace<Doc, Stage>
                  : Stage extends { $facet: unknown }
                    ? ApplyFacet<Doc, Stage>
                    : Stage extends { $sortByCount: unknown }
                      ? { _id: unknown; count: number }
                      : Stage extends { $bucket: unknown } | { $bucketAuto: unknown }
                        ? ApplyBucket
                        : Stage extends { $searchMeta: unknown }
                          ? ApplySearchMeta
                          : Stage extends { $geoNear: { distanceField: infer Field } }
                            ? Field extends string
                              ? Doc & { [K in Field]: number }
                              : Doc
                            : Stage extends { $setWindowFields: unknown }
                              ? ApplyWindowFields<Doc, Stage>
                              : Stage extends { $fill: unknown }
                                ? ApplyFill<Doc, Stage>
                                : Stage extends { $collStats: unknown }
                                  ? MongooseCollStats
                                  : Stage extends { $indexStats: unknown }
                                    ? MongooseIndexStats
                                    : Stage extends { $planCacheStats: unknown }
                                      ? Record<string, unknown>
                                      : Stage extends { $queryStats: unknown }
                                        ? MongooseQueryStats
                                        : Stage extends { $querySettings: unknown }
                                          ? MongooseQuerySettings
                                          : Stage extends { $listSearchIndexes: unknown }
                                            ? MongooseSearchIndexInfo
                                            : Stage extends { $listSessions: unknown }
                                              ? Record<string, unknown>
                                              : Stage extends { $changeStream: unknown }
                                                ? MongooseChangeStreamEvent<Doc>
                                                : Doc;

/** 按元组顺序把各阶段应用到文档上。数组被拓宽成联合时，结果退回为原文档。 */
export type ApplyPipeline<
  Doc,
  Stages extends readonly unknown[],
> = number extends Stages['length']
  ? Doc
  : Stages extends readonly [infer First, ...infer Rest]
    ? ApplyPipeline<ApplyStage<Doc, First>, Rest>
    : Doc;

type KnownStageName =
  MongoosePipelineStage<Record<string, unknown>> extends infer Stage
    ? Stage extends unknown
      ? keyof Stage
      : never
    : never;

type CheckLookupPipeline<Stages> = {
  [I in keyof Stages]: Stages[I] extends object
    ? keyof Stages[I] extends KnownStageName
      ? Stages[I]
      : never
    : never;
};

export type CheckNamedPipelines<
  Doc,
  Pipelines,
  Schemas extends Record<string, unknown> = Record<string, never>,
> = {
  [K in keyof Pipelines]: Pipelines[K] extends readonly unknown[]
    ? CheckPipeline<Doc, Pipelines[K], Schemas>
    : never;
};

export type CheckUnionWith<
  _Doc,
  Options,
  _Schemas extends Record<string, unknown> = Record<string, never>,
> = Options extends string
  ? Options
  : Options extends { pipeline: infer Pipeline }
    ? Pipeline extends readonly unknown[]
      ? Omit<Options, 'pipeline'> & {
          pipeline: CheckLookupPipeline<Pipeline>;
        }
      : never
    : Options;

type CheckReplaceRoot<Doc, Root> = Root extends string
  ? Root extends `$${string}`
    ? CheckExpr<Doc, Root>
    : never
  : CheckExpr<Doc, Root>;

type CheckSortByCount<Doc, Spec> =
  Spec extends PathExpr<Doc>
    ? Spec
    : Spec extends object
      ? [Extract<keyof Spec, `$${string}`>] extends [never]
        ? never
        : CheckExpr<Doc, Spec>
      : never;

export type CheckFusionPipelines<
  Doc,
  Options,
  Schemas extends Record<string, unknown> = Record<string, never>,
> = Options extends { input: { pipelines: infer Pipelines } }
  ? Omit<Options, 'input'> & {
      input: Omit<Options['input'], 'pipelines'> & {
        pipelines: CheckNamedPipelines<Doc, Pipelines, Schemas>;
      };
    }
  : never;

export type CheckFill<Doc, Spec> = Spec extends { output: infer Out }
  ? Omit<Spec, 'output'> & {
      output: {
        [K in keyof Out]: K extends DocumentPath<Doc>
          ? Out[K] extends MongooseFill<Doc>['output'][K]
            ? Out[K]
            : never
          : never;
      };
    }
  : never;

type CheckWindowFields<Doc, Spec> = Spec extends { sortBy: infer Sort }
  ? Omit<Spec, 'sortBy'> & { sortBy: MongooseSort<Doc> & CheckSort<Doc, Sort> }
  : Spec extends MongooseSetWindowFields<Doc>
    ? Spec
    : never;

type CheckDensify<Doc, Spec> = Spec extends MongooseDensify<Doc> ? Spec : never;

type CheckUnset<Doc, Spec> = Spec extends DocumentPath<Doc> | readonly DocumentPath<Doc>[]
  ? Spec
  : never;

type CheckUnwind<Doc, Spec> = Spec extends
  | `$${DocumentPath<Doc>}`
  | {
      path: `$${DocumentPath<Doc>}`;
      includeArrayIndex?: string;
      preserveNullAndEmptyArrays?: boolean;
    }
  ? Spec
  : never;

type ExactStage<
  Doc,
  Stage,
  Schemas extends Record<string, unknown> = Record<string, never>,
> = Stage extends { $match: infer Match }
  ? {
      $match: MongooseFilterHint<Doc, Match> &
        ReportInvalidFilter<Doc, CheckFilter<Doc, Match>> &
        ReportInvalidAdditionalFilter<
          Doc,
          CheckAdditionalFilter<Schemas, Match>,
          CheckFilter<Doc, Match>
        >;
    }
  : Stage extends { $group: infer Group }
    ? { $group: Group & MongooseGroup<Doc> & CheckGroup<Doc, Group> }
    : Stage extends { $addFields: infer Fields }
      ? {
          $addFields: Fields &
            AddFieldsHint<Doc> &
            MongooseAddFields<Doc> &
            CheckExprFields<Doc, Fields>;
        }
      : Stage extends { $set: infer Fields }
        ? {
            $set: Fields &
              AddFieldsHint<Doc> &
              MongooseAddFields<Doc> &
              CheckExprFields<Doc, Fields>;
          }
        : Stage extends { $project: infer Proj }
          ? {
              $project: Proj &
                MongooseAggregateProjection<Doc> &
                CheckAggregateProjection<Doc, Proj>;
            }
          : Stage extends { $sort: infer Sort }
            ? { $sort: MongooseSort<Doc> & CheckSort<Doc, Sort> }
            : Stage extends { $fill: infer Spec }
              ? { $fill: CheckFill<Doc, Spec> }
              : Stage extends { $setWindowFields: infer Spec }
                ? { $setWindowFields: CheckWindowFields<Doc, Spec> }
                : Stage extends { $densify: infer Spec }
                  ? { $densify: CheckDensify<Doc, Spec> }
                  : Stage extends { $unset: infer Spec }
                    ? { $unset: CheckUnset<Doc, Spec> }
                    : Stage extends { $unwind: infer Spec }
                      ? { $unwind: CheckUnwind<Doc, Spec> }
                      : Stage extends { $facet: infer Facets }
                        ? { $facet: CheckNamedPipelines<Doc, Facets, Schemas> }
                        : Stage extends { $rankFusion: infer Fusion }
                          ? Fusion extends { input: { pipelines: infer Pipelines } }
                            ? {
                                $rankFusion: Omit<Fusion, 'input'> & {
                                  input: Omit<Fusion['input'], 'pipelines'> & {
                                    pipelines: CheckNamedPipelines<
                                      Doc,
                                      Pipelines,
                                      Schemas
                                    >;
                                  };
                                };
                              }
                            : never
                          : Stage extends { $scoreFusion: infer Fusion }
                            ? Fusion extends { input: { pipelines: infer Pipelines } }
                              ? {
                                  $scoreFusion: Omit<Fusion, 'input'> & {
                                    input: Omit<Fusion['input'], 'pipelines'> & {
                                      pipelines: CheckNamedPipelines<
                                        Doc,
                                        Pipelines,
                                        Schemas
                                      >;
                                    };
                                  };
                                }
                              : never
                            : Stage extends { $lookup: infer Lookup }
                              ? Lookup extends { pipeline: infer Nested }
                                ? Nested extends readonly unknown[]
                                  ? {
                                      $lookup: Omit<Lookup, 'pipeline'> & {
                                        pipeline: CheckLookupPipeline<Nested>;
                                      };
                                    }
                                  : { $lookup: Lookup }
                                : { $lookup: Lookup }
                              : Stage extends { $graphLookup: infer Graph }
                                ? Graph extends { startWith: infer Start }
                                  ? {
                                      $graphLookup: Omit<Graph, 'startWith'> & {
                                        startWith: CheckExpr<Doc, Start>;
                                      };
                                    }
                                  : { $graphLookup: Graph }
                                : Stage extends { $redact: infer Expr }
                                  ? { $redact: CheckExpr<Doc, Expr> }
                                  : Stage extends { $replaceRoot: infer Root }
                                    ? Root extends { newRoot: infer NewRoot }
                                      ? {
                                          $replaceRoot: {
                                            newRoot: CheckReplaceRoot<Doc, NewRoot>;
                                          };
                                        }
                                      : never
                                    : Stage extends { $replaceWith: infer Root }
                                      ? { $replaceWith: CheckReplaceRoot<Doc, Root> }
                                      : Stage extends { $sortByCount: infer Spec }
                                        ? { $sortByCount: CheckSortByCount<Doc, Spec> }
                                        : Stage extends { $unionWith: infer Union }
                                          ? Union extends { pipeline: infer Nested }
                                            ? Nested extends readonly unknown[]
                                              ? {
                                                  $unionWith: Omit<Union, 'pipeline'> & {
                                                    pipeline: CheckLookupPipeline<Nested>;
                                                  };
                                                }
                                              : { $unionWith: Union }
                                            : { $unionWith: Union }
                                          : Stage extends MongoosePipelineStage<Doc>
                                            ? Stage
                                            : never;

export type CheckPipeline<
  Doc,
  Stages extends readonly unknown[],
  Schemas extends Record<string, unknown> = Record<string, never>,
> = number extends Stages['length']
  ? readonly MongoosePipelineStage<Doc>[]
  : Stages extends readonly [infer First, ...infer Rest]
    ? readonly [
        ExactStage<Doc, First, Schemas>,
        ...CheckPipeline<ApplyStage<Doc, First>, Rest, Schemas>,
      ]
    : readonly [];
