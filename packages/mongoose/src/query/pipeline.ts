import type { mongo } from 'mongoose';
import type { DocumentPath, PathValue } from './paths';
import type { CheckExpr, CheckFilter, MongooseExpr, MongooseFilter } from './filter';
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
 * 若后续官方给 `PipelineStage` 绑上文档泛型并收紧 `$match`，再对照收缩本文件。
 */

type PathExpr<Doc> = `$${DocumentPath<Doc>}`;

export type MongooseAccumulator<Doc> =
  | { $sum: 1 | number | PathExpr<Doc> }
  | { $avg: PathExpr<Doc> }
  | { $min: PathExpr<Doc> }
  | { $max: PathExpr<Doc> }
  | { $first: PathExpr<Doc> }
  | { $last: PathExpr<Doc> }
  | { $push: PathExpr<Doc> | Record<string, PathExpr<Doc>> }
  | { $addToSet: PathExpr<Doc> }
  | { $count: Record<string, never> };

export type MongooseGroupId<Doc> =
  PathExpr<Doc> | null | { [key: string]: PathExpr<Doc> };

export type MongooseGroup<Doc> = {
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

export type MongooseLookup<Doc = Record<string, unknown>> = {
  from: string;
  as: string;
  localField?: DocumentPath<Doc>;
  foreignField?: string;
  let?: Record<string, string>;
  /** 对方集合字段未知，子 pipeline 只检查阶段名。 */
  pipeline?: readonly MongoosePipelineStage<Record<string, unknown>>[];
};

export type MongooseLooseStage = {
  [key: string]: unknown;
};

/**
 * `$search` 查询体。
 * Atlas 可用；MongoDB 8.2 起自管 Community / Enterprise 也可用。
 */
type MongooseSearchPathSpec<Doc> =
  DocumentPath<Doc> | '*' | { value: DocumentPath<Doc> | '*'; multi?: string };

export type MongooseSearchPath<Doc> =
  MongooseSearchPathSpec<Doc> | readonly MongooseSearchPathSpec<Doc>[];

export type MongooseSearchOperator<Doc> = {
  query?: string | readonly string[];
  path?: MongooseSearchPath<Doc>;
  value?: unknown;
  fuzzy?: Record<string, unknown>;
  score?: Record<string, unknown>;
};

/**
 * `$search` 查询体。
 * Atlas 可用；MongoDB 8.2 起自管 Community / Enterprise 也可用。
 * 常用算子按字段路径检查；其余 Search 算子仍接受对象，避免把整门 Search 语言一次性建模。
 */
export type MongooseSearch<Doc = Record<string, unknown>> = {
  index?: string;
  highlight?: {
    path: MongooseSearchPath<Doc>;
    maxCharsToExamine?: number;
    maxNumPassages?: number;
  };
  count?: Record<string, unknown>;
  returnStoredSource?: boolean;
  scoreDetails?: boolean;
  searchAfter?: string;
  searchBefore?: string;
  sort?: Record<string, unknown>;
  text?: MongooseSearchOperator<Doc>;
  equals?: MongooseSearchOperator<Doc>;
  autocomplete?: MongooseSearchOperator<Doc>;
  wildcard?: MongooseSearchOperator<Doc>;
  regex?: MongooseSearchOperator<Doc>;
  phrase?: MongooseSearchOperator<Doc>;
  range?: MongooseSearchOperator<Doc> & {
    gt?: unknown;
    gte?: unknown;
    lt?: unknown;
    lte?: unknown;
  };
  exists?: { path: MongooseSearchPath<Doc> };
  compound?: {
    must?: readonly MongooseSearch<Doc>[];
    mustNot?: readonly MongooseSearch<Doc>[];
    should?: readonly MongooseSearch<Doc>[];
    filter?: readonly MongooseSearch<Doc>[];
    minimumShouldMatch?: number;
  };
  [operator: string]: unknown;
};

/**
 * `$vectorSearch`。
 * Atlas 自 MongoDB 6.0.11 起可用；MongoDB 8.2 起自管部署也可用。
 */
export type MongooseVectorSearch<Doc> = {
  index: string;
  path: DocumentPath<Doc>;
  numCandidates?: number;
  limit: number;
  exact?: boolean;
  filter?: MongooseFilter<Doc>;
} & (
  | { queryVector: readonly number[]; query?: never; model?: never }
  | { query: { text: string }; queryVector?: never; model?: string }
);

/** `$rankFusion`。MongoDB 8.0 起可用。 */
export type MongooseRankFusion<Doc> = {
  input: {
    pipelines: {
      [name: string]: readonly MongoosePipelineStage<Doc>[];
    };
  };
  combination?: {
    weights?: { [name: string]: number };
  };
  scoreDetails?: boolean;
};

/** `$scoreFusion`。MongoDB 8.3 起可用。 */
export type MongooseScoreFusion<Doc> = {
  input: {
    pipelines: {
      [name: string]: readonly MongoosePipelineStage<Doc>[];
    };
    normalization?: 'none' | 'sigmoid' | 'minMaxScaler';
  };
  combination?: {
    weights?: { [name: string]: number };
    method?: 'avg' | 'expression';
    expression?: MongooseExpr<Doc> | Record<string, unknown>;
  };
  scoreDetails?: boolean;
};

/**
 * `$rerank`。
 * Atlas 专用，MongoDB 9.0 起可用；自管部署不可用。
 */
export type MongooseRerank<Doc> = {
  query: { text: string };
  path: DocumentPath<Doc>;
  numDocsToRerank: number;
  model: string;
};

export type MongooseGeoNear<Doc> = {
  near: Record<string, unknown> | readonly [number, number];
  distanceField: string;
  spherical?: boolean;
  maxDistance?: number;
  minDistance?: number;
  query?: MongooseFilter<Doc>;
  distanceMultiplier?: number;
  includeLocs?: string;
  key?: string;
};

export type MongooseGraphLookup<Doc = Record<string, unknown>> = {
  from: string;
  startWith: MongooseExpr<Doc>;
  connectFromField: string;
  connectToField: string;
  as: string;
  maxDepth?: number;
  depthField?: string;
  restrictSearchWithMatch?: Record<string, unknown>;
};

export type MongooseMerge =
  | string
  | {
      into: string | { db: string; coll: string };
      on?: string | readonly string[];
      whenMatched?:
        | 'replace'
        | 'keepExisting'
        | 'merge'
        | 'fail'
        | readonly Record<string, unknown>[];
      whenNotMatched?: 'insert' | 'discard' | 'fail';
    };

export type MongooseOut = string | { db: string; coll: string };

export type MongooseListSessions =
  | { users?: readonly { user: string; db: string }[]; allUsers?: never }
  | { allUsers: true; users?: never }
  | Record<string, never>;

export type MongooseUnionWith<_Doc = Record<string, unknown>> =
  | string
  | {
      coll: string;
      /** 对方集合字段未知，子 pipeline 只检查阶段名。 */
      pipeline?: readonly MongoosePipelineStage<Record<string, unknown>>[];
    }
  | {
      coll?: string;
      /** 对方集合字段未知，子 pipeline 只检查阶段名。 */
      pipeline: readonly MongoosePipelineStage<Record<string, unknown>>[];
    };

export type MongooseFacet<Doc> = {
  [name: string]: readonly MongoosePipelineStage<Doc>[];
};

export type MongooseSetWindowFields<Doc> = {
  partitionBy?: PathExpr<Doc> | MongooseExpr<Doc>;
  sortBy?: MongooseSort<Doc>;
  output: {
    [field: string]: {
      [operator: string]: unknown;
      window?: Record<string, unknown>;
    };
  };
};

export type MongooseAddFields<Doc> = {
  [field: string]: MongooseExpr<Doc> | PathValue<Doc, DocumentPath<Doc>>;
};

export type MongooseBucket<Doc> = {
  groupBy: MongooseExpr<Doc> | PathExpr<Doc>;
  boundaries: readonly unknown[];
  default?: unknown;
  output?: MongooseAddFields<Doc>;
};

export type MongooseBucketAuto<Doc> = {
  groupBy: MongooseExpr<Doc> | PathExpr<Doc>;
  buckets: number;
  output?: MongooseAddFields<Doc>;
  granularity?: string;
};

/** MongoDB 5.1 起可用。 */
export type MongooseDensify<Doc> = {
  field: DocumentPath<Doc>;
  partitionByFields?: readonly DocumentPath<Doc>[];
  range: {
    step: number;
    bounds: 'full' | 'partition' | readonly unknown[];
    unit?: string;
  };
};

/** MongoDB 5.3 起可用。 */
export type MongooseFill<Doc> = {
  partitionBy?: PathExpr<Doc> | MongooseExpr<Doc>;
  partitionByFields?: readonly DocumentPath<Doc>[];
  sortBy?: MongooseSort<Doc>;
  output: {
    [P in DocumentPath<Doc>]?: { value: unknown } | { method: 'linear' | 'locf' };
  };
};

export type MongoosePipelineStage<Doc> =
  | { $match: MongooseFilter<Doc> }
  | { $project: MongooseProjection<Doc> | Record<string, unknown> }
  | { $sort: MongooseSort<Doc> }
  | { $limit: number }
  | { $skip: number }
  | { $count: string }
  | { $listSessions: MongooseListSessions }
  | { $unset: DocumentPath<Doc> | readonly DocumentPath<Doc>[] }
  | { $addFields: MongooseAddFields<Doc> }
  | { $set: MongooseAddFields<Doc> }
  | { $sample: { size: number } }
  | {
      $unwind:
        | PathExpr<Doc>
        | {
            path: PathExpr<Doc>;
            includeArrayIndex?: string;
            preserveNullAndEmptyArrays?: boolean;
          };
    }
  | { $group: MongooseGroup<Doc> }
  | { $lookup: MongooseLookup<Doc> }
  | {
      $replaceRoot: {
        newRoot: PathExpr<Doc> | Record<string, unknown>;
      };
    }
  | { $replaceWith: PathExpr<Doc> | Record<string, unknown> }
  | { $bucket: MongooseBucket<Doc> }
  | { $bucketAuto: MongooseBucketAuto<Doc> }
  | { $sortByCount: PathExpr<Doc> | Record<string, unknown> }
  | { $facet: MongooseFacet<Doc> }
  | { $unionWith: MongooseUnionWith<Doc> }
  | { $graphLookup: MongooseGraphLookup<Doc> }
  | { $geoNear: MongooseGeoNear<Doc> }
  | { $redact: MongooseExpr<Doc> }
  /** MongoDB 4.2 起可用。 */
  | { $merge: MongooseMerge }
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
  | { $collStats: Record<string, unknown> }
  | { $indexStats: Record<string, never> | Record<string, unknown> }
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

export type MongooseCollStats = {
  ns?: string;
  count?: number;
  size?: number;
  avgObjSize?: number;
  storageSize?: number;
} & Record<string, unknown>;

export type MongooseIndexStats = {
  name?: string;
  key?: Record<string, unknown>;
  host?: string;
  accesses?: { ops?: number; since?: Date };
} & Record<string, unknown>;

export type MongooseQueryStats = Record<string, unknown>;

export type MongooseQuerySettings = Record<string, unknown>;

export type MongooseSearchIndexInfo = {
  id?: string;
  name?: string;
  type?: string;
  status?: string;
  queryable?: boolean;
} & Record<string, unknown>;

/** `$changeStream` 事件。MongoDB 3.6 起可用。 */
export type MongooseChangeStreamEvent<Doc> = {
  _id: unknown;
  operationType: string;
  fullDocument?: Doc;
  fullDocumentBeforeChange?: Doc;
  ns?: { db: string; coll: string };
  to?: { db: string; coll: string };
  documentKey?: { _id: unknown };
  updateDescription?: {
    updatedFields?: Record<string, unknown>;
    removedFields?: string[];
    truncatedArrays?: readonly { field: string; newSize: number }[];
  };
  clusterTime?: unknown;
  txnNumber?: number;
  lsid?: Record<string, unknown>;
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
  ? Omit<Spec, 'sortBy'> & { sortBy: CheckSort<Doc, Sort> }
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
      $match: Match &
        MongooseFilter<Doc> &
        CheckFilter<Doc, Match> &
        CheckAdditionalFilter<Schemas, Match>;
    }
  : Stage extends { $group: infer Group }
    ? { $group: Group & MongooseGroup<Doc> & CheckGroup<Doc, Group> }
    : Stage extends { $addFields: infer Fields }
      ? {
          $addFields: Fields & {
            [P in DocumentPath<Doc>]?: MongooseExpr<Doc> | PathValue<Doc, P>;
          } & MongooseAddFields<Doc> &
            CheckExprFields<Doc, Fields>;
        }
      : Stage extends { $set: infer Fields }
        ? {
            $set: Fields & {
              [P in DocumentPath<Doc>]?: MongooseExpr<Doc> | PathValue<Doc, P>;
            } & MongooseAddFields<Doc> &
              CheckExprFields<Doc, Fields>;
          }
        : Stage extends { $project: infer Proj }
          ? {
              $project: Proj &
                MongooseAggregateProjection<Doc> &
                CheckAggregateProjection<Doc, Proj>;
            }
          : Stage extends { $sort: infer Sort }
            ? { $sort: Sort & MongooseSort<Doc> & CheckSort<Doc, Sort> }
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
