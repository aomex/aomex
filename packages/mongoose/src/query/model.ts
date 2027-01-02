import type { AnyField } from '../field/field';
import type {
  Aggregate,
  AggregateCursorOptions,
  AggregateOptions,
  Connection,
  CreateOptions,
  Cursor,
  HydrateOptions,
  InsertManyOptions,
  LeanOptions,
  Model,
  ModifyResult,
  mongo,
  MongooseBaseQueryOptions,
  SchemaOptions,
  QueryOptions,
  QueryWithHelpers,
  SaveOptions,
  UpdateWriteOpResult,
  MongooseBulkWriteOptions,
} from 'mongoose';
import type {
  CheckCondition,
  CheckElemMatch,
  CheckFilter,
  ReportInvalidCondition,
  ReportInvalidAdditionalFilter,
  ReportInvalidFilter,
  MongooseCondition,
  MongooseObjectCondition,
  MongooseEquality,
  MongooseInValue,
  CheckExpr,
  MongooseExpr,
  MongooseFilter,
  MongooseFilterHint,
} from './filter';
import type { QueryDocument } from './paths';
import type {
  ApplyPipeline,
  CheckAggregateProjection,
  CheckFusionPipelines,
  CheckGroup,
  CheckNamedPipelines,
  CheckPipeline,
  CheckUnionWith,
  CheckExprFields,
  MongooseAddFields,
  MongooseChangeStreamEvent,
  MongooseDensify,
  MongooseFacet,
  CheckFill,
  MongooseFill,
  MongooseGeoNear,
  MongooseGraphLookup,
  MongooseGroup,
  MongooseLookup,
  MongoosePipelineStage,
  MongooseRankFusion,
  MongooseRerank,
  MongooseScoreFusion,
  MongooseSearch,
  MongooseUnionWith,
  MongooseVectorSearch,
} from './pipeline';
import type {
  ApplyProjection,
  CheckProjection,
  ProjectionIsInclusion,
  CheckSelect,
  CheckSort,
  IsEmptySort,
  MergeSelectProjection,
  MongooseProjection,
  MongooseProjectionArg,
  MongooseSelect,
  MongooseSelectToken,
  MongooseSort,
  MongooseSortArg,
  MongooseSortList,
  MongooseSortToken,
  NormalizeSelect,
} from './projection';
import type {
  MongooseReplacement,
  MongooseSetFields,
  MongooseSetValue,
  MongooseUpdate,
  MongooseUpdateOperators,
} from './update';
import type {
  MongooseCreate,
  MongooseInsertManyArg,
  MongoosePartialWrite,
  MongooseCastObjectResult,
  MongooseCastObjectIgnoreErrorsResult,
  MongooseApplyDefaultsResult,
  MongooseInitResult,
  MongooseHydrateDefaultsOffResult,
  MongooseApplyTimestampsResult,
  CheckAdditionalFilter,
  CheckAdditionalFilterPath,
  StrictSetPath,
  StrictSetValues,
  StrictUpdate,
  StrictWrite,
} from './write';
import type { MongooseDocument, mongooseDocumentBrand } from './document';
import type {
  ArrayPath,
  DocumentPath,
  ModPath,
  NumericPath,
  PathValue,
  UpdatePath,
} from './paths';
import type { DefaultsOffOutput } from '../type-d';

/** 去掉条件类型别名外壳，让 `where` 参数 hover 直接看到字段取值。 */
type ShowCondition<T> = T extends infer U ? U : never;

type PathExprOrValue<Doc> = DocumentPath<Doc> | `$${DocumentPath<Doc>}`;

/**
 * mongoose@9.13.6 的 `Model` / `Query` 查询入口：
 * - `find` / `findOne` / `update*` / `delete*` 的 filter 是 `QueryFilter<T>`，并另有 `Query<any, any>` 重载
 * - `findById(id)` 的 id 是 `any`
 * - `distinct(field)` 的 field 是 `string`，未知路径结果变成 `unknown`
 * - `Query.where` / `gt` / `in` / `elemMatch` 的 path 是 `string`，值是 `any`
 * - `Query.select` / `find` 投影即使选出部分字段，结果仍常常保持完整文档类型
 * - `aggregate()` 默认结果 `any`
 * - `findAndCount` 使用松 filter
 *
 * `defineMongooseModel` 不再把这个松 `Model` 当作公共返回类型。
 * 运行时仍是同一个 mongoose model，只是查询入口换成下面的严格签名。
 * 需要官方松类型时走 `model.raw`。
 */

export declare const mongooseModelBrand: unique symbol;

export type MongooseModelBrand<
  Raw,
  Fields extends Record<string, AnyField>,
  Hydrated,
  Lean,
  Schemas extends Record<string, unknown> = Fields,
> = {
  /** 原始文档形状。 */
  raw: Raw;
  /** 字段表。 */
  fields: Fields;
  /** hydrated 文档类型。 */
  hydrated: Hydrated;
  /** lean 文档类型。 */
  lean: Lean;
  /** schema 字段表。 */
  schemas: Schemas;
};

type LooseModelKeys =
  | 'aggregate'
  | 'bulkWrite'
  | 'create'
  | 'insertMany'
  | 'insertOne'
  | 'hydrate'
  | 'validate'
  | 'castObject'
  | 'applyDefaults'
  | 'applyTimestamps'
  | 'applyVirtuals'
  | 'populate'
  | 'watch'
  | 'createSearchIndex'
  | 'createSearchIndexes'
  | 'dropSearchIndex'
  | 'listSearchIndexes'
  | 'updateSearchIndex'
  | 'countDocuments'
  | 'deleteMany'
  | 'deleteOne'
  | 'distinct'
  | 'estimatedDocumentCount'
  | 'exists'
  | 'find'
  | 'findAndCount'
  | 'findById'
  | 'findByIdAndDelete'
  | 'findByIdAndUpdate'
  | 'findOne'
  | 'findOneAndDelete'
  | 'findOneAndReplace'
  | 'findOneAndUpdate'
  | 'replaceOne'
  | 'updateMany'
  | 'updateOne'
  | 'where'
  | '$where'
  | 'namespace'
  | 'discriminator'
  | 'discriminators'
  | 'useConnection'
  | 'init';

type LooseQueryKeys =
  | 'all'
  | 'and'
  | 'box'
  | 'circle'
  | 'countDocuments'
  | 'cursor'
  | 'geometry'
  | 'hint'
  | 'intersects'
  | 'maxDistance'
  | 'mongooseOptions'
  | 'near'
  | 'polygon'
  | 'populate'
  | 'transform'
  | 'within'
  | 'deleteMany'
  | 'deleteOne'
  | 'distinct'
  | 'elemMatch'
  | 'equals'
  | 'estimatedDocumentCount'
  | 'exists'
  | 'find'
  | 'findAndCount'
  | 'findById'
  | 'findByIdAndDelete'
  | 'findByIdAndUpdate'
  | 'findOne'
  | 'findOneAndDelete'
  | 'findOneAndReplace'
  | 'findOneAndUpdate'
  | 'get'
  | 'getFilter'
  | 'getQuery'
  | 'getUpdate'
  | 'gt'
  | 'gte'
  | 'in'
  | 'lean'
  | 'limit'
  | 'lt'
  | 'lte'
  | 'merge'
  | 'mod'
  | 'ne'
  | 'nin'
  | 'nor'
  | 'or'
  | 'orFail'
  | 'projection'
  | 'regex'
  | 'replaceOne'
  | 'select'
  | 'set'
  | 'setOptions'
  | 'setQuery'
  | 'setUpdate'
  | 'size'
  | 'skip'
  | 'slice'
  | 'sort'
  | 'updateMany'
  | 'updateOne'
  | 'where'
  | '$where'
  | 'isPathSelectedInclusive'
  | 'model'
  | 'toConstructor'
  | 'explain'
  | 'exec'
  | 'then'
  | 'catch'
  | 'finally'
  | 'allowDiskUse'
  | 'batchSize'
  | 'clone'
  | 'collation'
  | 'comment'
  | 'error'
  | 'j'
  | 'maxTimeMS'
  | 'pre'
  | 'post'
  | 'read'
  | 'readConcern'
  | 'sanitizeProjection'
  | 'schemaLevelProjections'
  | 'session'
  | 'tailable'
  | 'w'
  | 'wtimeout';

type LooseAggregateKeys =
  | 'addFields'
  | 'append'
  | 'count'
  | 'densify'
  | 'facet'
  | 'fill'
  | 'graphLookup'
  | 'group'
  | 'lookup'
  | 'match'
  | 'near'
  | 'project'
  | 'redact'
  | 'replaceRoot'
  | 'sample'
  | 'search'
  | 'set'
  | 'skip'
  | 'limit'
  | 'sort'
  | 'sortByCount'
  | 'unionWith'
  | 'unwind'
  | 'out'
  | 'model'
  | 'cursor'
  | 'explain'
  | 'addCursorFlag'
  | 'allowDiskUse'
  | 'collation'
  | 'read'
  | 'readConcern'
  | 'option'
  | 'session';

type IdValue<Doc> = Doc extends { _id: infer Id }
  ? Id | (Id extends mongo.ObjectId ? string : never)
  : mongo.ObjectId | string;

/** `exists` / 读出结果里的 `_id` 是库内存储类型，不是查询入参的 hex 字符串。 */
type StoredId<Doc> = Doc extends { _id: infer Id } ? Id : mongo.ObjectId;

type KnownOptionKeys<T> = {
  [
    K in keyof T as string extends K
      ? never
      : number extends K
        ? never
        : symbol extends K
          ? never
          : K
  ]: T[K];
};

type QueryOpts<Raw> = Omit<
  KnownOptionKeys<QueryOptions<Raw> & MongooseBaseQueryOptions<Raw>>,
  'projection' | 'sort' | 'fields' | 'new' | 'returnOriginal'
> & {
  /** 投影，只接受当前模型路径。 */
  projection?: MongooseProjectionArg<DocOf<Raw>> | null;
  /** 排序，只接受当前模型路径。 */
  sort?: MongooseSortArg<DocOf<Raw>> | null;
  /** 投影别名，与 `projection` 相同。 */
  fields?: MongooseProjectionArg<DocOf<Raw>> | null;
  /** 选择或排除字段。 */
  select?: MongooseSelect<DocOf<Raw>> | null;
};

type IsExactUndefined<T> = [undefined] extends [T]
  ? [T] extends [undefined]
    ? true
    : false
  : false;

type IsClearedOption<T> =
  IsExactUndefined<T> extends true ? true : [T] extends [null] ? true : false;

type CheckOptionProjection<Doc, Proj> =
  IsClearedOption<Proj> extends true
    ? unknown
    : undefined extends Proj
      ? unknown
      : { projection: Proj & CheckProjection<Doc, Proj> };

type CheckQueryOpts<Doc, Opts> = (Opts extends { sort: infer Sort }
  ? undefined extends Sort
    ? unknown
    : [Sort] extends [null]
      ? unknown
      : { sort: Sort & CheckSort<Doc, Sort> }
  : unknown) &
  (Opts extends { projection: infer Proj } ? CheckOptionProjection<Doc, Proj> : unknown) &
  (Opts extends { fields: infer Fields }
    ? IsClearedOption<Fields> extends true
      ? unknown
      : undefined extends Fields
        ? unknown
        : { fields: Fields & CheckProjection<Doc, Fields> }
    : unknown) &
  (Opts extends { select: infer Sel }
    ? IsClearedOption<Sel> extends true
      ? unknown
      : undefined extends Sel
        ? unknown
        : { select: Sel & CheckSelect<Doc, Sel> }
    : unknown);

type OptionProjectionValue<Opts> = Opts extends { projection: infer Proj }
  ? Proj
  : 'absent';

type OptionSelectValue<Opts> = Opts extends { select: infer Sel } ? Sel : 'absent';

type OptionFieldsValue<Opts> = Opts extends { fields: infer Fields } ? Fields : 'absent';

/** mongoose `projection()` 会先清空再选字段；`null` / `undefined` 得到完整文档。`select()` 在现有投影上合并。 */
type ApplyOptionProjection<Doc, Current, Proj> = [Proj] extends ['absent']
  ? Current
  : IsClearedOption<Proj> extends true
    ? Doc
    : undefined extends Proj
      ? Current
      : ApplyProjection<Doc, Proj>;

type ResetOrKeepProjection<Current, Proj> = [Proj] extends ['absent']
  ? Current
  : IsClearedOption<Proj> extends true
    ? {}
    : undefined extends Proj
      ? Current
      : NormalizeSelect<Proj>;

type MergeOrKeepSelect<Current, Sel> =
  IsPresentOption<Sel> extends true ? MergeSelectProjection<Current, Sel> : Current;

type ProjectionThenSelectSpec<Current, Opts> = MergeOrKeepSelect<
  ResetOrKeepProjection<Current, OptionProjectionValue<Opts>>,
  OptionSelectValue<Opts>
>;

type SelectThenProjectionSpec<Current, Opts> = ResetOrKeepProjection<
  MergeOrKeepSelect<Current, OptionSelectValue<Opts>>,
  OptionProjectionValue<Opts>
>;

type QueryProjectionFromOpts<Current, Opts> =
  IsPresentOption<OptionProjectionValue<Opts>> extends true
    ? IsPresentOption<OptionSelectValue<Opts>> extends true
      ? {
          [
            K in CommonSelectedKeys<
              ApplyProjection<
                Record<string, unknown>,
                ProjectionThenSelectSpec<Current, Opts>
              >,
              ApplyProjection<
                Record<string, unknown>,
                SelectThenProjectionSpec<Current, Opts>
              >
            >
          ]: 1;
        }
      : ResetOrKeepProjection<Current, OptionProjectionValue<Opts>>
    : MergeOrKeepSelect<
        Opts extends { projection: infer Proj }
          ? ResetOrKeepProjection<Current, Proj>
          : Current,
        OptionSelectValue<Opts>
      >;

type FindProjectionSpec<ProjArg> = [ProjArg] extends [null | undefined]
  ? {}
  : NormalizeSelect<ProjArg>;

/** mongoose `find` 先 `select(projection)`，再 `setOptions`；`options.projection` 会重置投影。 */
type ResolvedFindProjection<Doc, ProjArg, Opts> = QuerySelectedFromOpts<
  Doc,
  Opts,
  FindProjectionSpec<ProjArg>
>;

/**
 * Query `findOne` / `findById` 先 `setOptions`，再 `select(projection)` 合并。
 * 未传 options 时只合并 projection。
 */
type QueryFindOneProjectionSpec<
  Current,
  ProjArg,
  Opts,
  HasOptions extends boolean,
> = HasOptions extends true
  ? [ProjArg] extends [null | undefined]
    ? QueryProjectionFromOpts<Current, Opts>
    : MergeSelectProjection<
        QueryProjectionFromOpts<Current, Opts>,
        FindProjectionSpec<ProjArg>
      >
  : [ProjArg] extends [null | undefined]
    ? Current
    : MergeSelectProjection<Current, FindProjectionSpec<ProjArg>>;

type QueryFindOneSelected<
  Doc,
  Current,
  ProjArg,
  Opts,
  HasOptions extends boolean,
> = ApplyProjection<Doc, QueryFindOneProjectionSpec<Current, ProjArg, Opts, HasOptions>>;

type IsPresentOption<T> = [T] extends ['absent']
  ? false
  : IsClearedOption<T> extends true
    ? false
    : undefined extends T
      ? false
      : true;

type ApplyPresentSelect<Current, Spec> =
  IsPresentOption<Spec> extends true ? ApplyProjection<Current, Spec> : Current;

type MergePresentSelectSpec<Current, Spec> =
  IsPresentOption<Spec> extends true ? MergeSelectProjection<Current, Spec> : Current;

type PresentOrAbsent<T> = IsPresentOption<T> extends true ? T : 'absent';

type QueryUpdateProjectionSpec<Current, Opts> = QueryProjectionFromOpts<
  MergePresentSelectSpec<
    MergePresentSelectSpec<Current, PresentOrAbsent<OptionProjectionValue<Opts>>>,
    PresentOrAbsent<OptionFieldsValue<Opts>>
  >,
  Omit<Opts, 'projection' | 'fields'> & {
    projection: IsPresentOption<OptionProjectionValue<Opts>> extends true
      ? 'absent'
      : OptionProjectionValue<Opts>;
  }
>;

type ModelUpdateProjectionSpec<Opts> = QueryUpdateProjectionSpec<
  MergePresentSelectSpec<
    {},
    IsPresentOption<OptionFieldsValue<Opts>> extends true
      ? OptionFieldsValue<Opts>
      : OptionProjectionValue<Opts>
  >,
  Opts
>;

/**
 * Query `findOneAndUpdate`：truthy `projection` / `fields` 走 `select()` 合并；
 * 清空的 `projection` 仍留给随后的 `setOptions` 重置。
 */
type ResolvedQueryUpdateProjection<Doc, Opts, Projection = {}> = ApplyProjection<
  Doc,
  QueryUpdateProjectionSpec<Projection, Opts>
>;

/** Model `findOneAndUpdate` 先 `select(fields || projection)`，再进入 Query `findOneAndUpdate`。 */
type ResolvedUpdateProjection<Doc, Opts> = ApplyProjection<
  Doc,
  ModelUpdateProjectionSpec<Opts>
>;

/** Model `findOneAndDelete` / `findOneAndReplace` 先 `select(options.select)`，随后 `setOptions` 时 `select` 已被清掉。 */
type ResolvedModelModifyProjection<Doc, Opts> = ApplyOptionProjection<
  Doc,
  ApplyPresentSelect<Doc, OptionSelectValue<Opts>>,
  OptionProjectionValue<Opts>
>;

/** mongoose 把 `null` / `undefined` / `false` / `''` 的 `defaultSort` 视为未设置。 */
export type HasDefaultSortOption<Opts> = Opts extends { defaultSort: infer DefaultSort }
  ? [Extract<DefaultSort, false | null | undefined | ''>] extends [never]
    ? IsEmptySort<DefaultSort> extends true
      ? false
      : true
    : false
  : false;

/** schema lean 的三种状态：开启、显式关闭、未声明。 */
export type SchemaLeanMode = boolean | 'off';

/** schema `lean: true` 或 lean 选项对象时，模型查询默认返回普通对象。`lean: false` / `null` 记为 `'off'`。 */
export type HasSchemaLeanOption<Opts> = Opts extends { lean: infer Lean }
  ? [Lean] extends [undefined]
    ? false
    : [Lean] extends [false | null]
      ? 'off'
      : true
  : false;

/** 把 schema lean 状态收成 Query 的 boolean lean 标记。 */
type SchemaLeanFlag<Mode extends SchemaLeanMode> = Mode extends true ? true : false;

/**
 * `setOptions` 未传 `lean` 且 schema 声明了 lean 时，会把 `_mongooseOptions.lean` 写回 schema 值。
 * 未声明 lean 时保持当前 Query 标记。
 */
type SchemaLeanAfterSetOptions<
  HasSchemaLean extends SchemaLeanMode,
  IsLean extends boolean,
> = HasSchemaLean extends true ? true : HasSchemaLean extends 'off' ? false : IsLean;

/** `setOptions` 未传 `lean` 时，schema lean 会覆盖当前 Query 的 lean 标记。 */
type QueryLeanAfterOptions<
  Opts,
  IsLean extends boolean,
  HasSchemaLean extends SchemaLeanMode,
> = QueryLeanFlag<Opts, SchemaLeanAfterSetOptions<HasSchemaLean, IsLean>>;

/** `null` / 未传 options 时不调用 `setOptions`，保持当前 lean 标记。 */
type QueryLeanAfterPassedOptions<
  Opts,
  IsLean extends boolean,
  HasSchemaLean extends SchemaLeanMode,
> = [Opts] extends [null | undefined]
  ? IsLean
  : QueryLeanAfterOptions<Opts, IsLean, HasSchemaLean>;

type QuerySortOption<Doc, Sort> = Sort &
  MongooseSortArg<Doc> &
  CheckSort<Doc, Sort> &
  (IsEmptySort<Sort> extends true ? never : Sort);

type FindAndCountSortOption<
  Doc,
  HasDefaultSort extends boolean,
  Opts,
> = HasDefaultSort extends true
  ? Opts extends { sort: infer Sort }
    ? { sort: QuerySortOption<Doc, Sort> }
    : { sort?: QuerySortOption<Doc, MongooseSortArg<Doc>> }
  : Opts extends { sort: infer Sort }
    ? { sort: QuerySortOption<Doc, Sort> }
    : { sort: QuerySortOption<Doc, MongooseSortArg<Doc>> };

type IsClearedSort<Sort> =
  IsExactUndefined<Sort> extends true
    ? true
    : [Sort] extends [null]
      ? true
      : IsEmptySort<Sort>;

type QueryHasSort<
  _HasDefaultSort extends boolean,
  Opts,
  Explicit = false,
> = Opts extends {
  sort: infer Sort;
}
  ? undefined extends Sort
    ? IsExactUndefined<Sort> extends true
      ? false
      : Explicit
    : IsClearedSort<Sort> extends true
      ? false
      : true
  : Explicit;

type QueryHasDefaultSort<HasDefaultSort extends boolean, Opts> = Opts extends {
  sort: infer Sort;
}
  ? undefined extends Sort
    ? IsExactUndefined<Sort> extends true
      ? false
      : HasDefaultSort
    : IsClearedSort<Sort> extends true
      ? false
      : HasDefaultSort
  : HasDefaultSort;

type QueryHasLimit<Opts, Explicit extends boolean = false> = Opts extends {
  limit: infer Limit;
}
  ? IsExactUndefined<Limit> extends true
    ? false
    : [Limit] extends [null]
      ? false
      : [Limit] extends [number]
        ? true
        : Explicit
  : Explicit;

type CanFindAndCount<
  HasSort extends boolean,
  HasLimit extends boolean,
  HasDefaultSort extends boolean,
> = HasLimit extends true ? (HasSort extends true ? true : HasDefaultSort) : false;

type QueryLeanFlag<Opts, Current extends boolean> = 'lean' extends keyof Opts
  ? [Opts['lean']] extends [undefined]
    ? false
    : Opts['lean'] extends infer Flag
      ? Flag extends unknown
        ? [Flag] extends [undefined]
          ? Current
          : [Flag] extends [false | null]
            ? false
            : true
        : never
      : never
  : Current;

/** `defaults: false` 跳过补 default；`null` / `undefined` 仍按 mongoose 视为未关闭。 */
export type QueryDefaultsFlag<
  Opts,
  Current extends boolean,
> = 'defaults' extends keyof Opts
  ? [Opts['defaults']] extends [undefined]
    ? true
    : Opts['defaults'] extends infer Flag
      ? Flag extends unknown
        ? [Flag] extends [undefined]
          ? Current
          : [Flag] extends [false]
            ? false
            : true
        : never
      : never
  : Current;

type QueryDefaultsAfterOptions<Opts, ApplyDefaults extends boolean> = QueryDefaultsFlag<
  Opts,
  ApplyDefaults
>;

/** mongoose `explain()` / `{ explain }` 为 true 或 verbosity 时，exec 返回执行计划。 */
export type QueryExplainResult = {
  /** explain 结果版本。 */
  explainVersion?: string;
  /** 查询计划。 */
  queryPlanner: mongo.Document;
  /** 执行统计。 */
  executionStats?: mongo.Document;
  /** 查询形状哈希。 */
  queryShapeHash?: string;
  /** 实际发给服务器的命令。 */
  command?: mongo.Document;
  /** 服务器信息。 */
  serverInfo?: mongo.Document;
  /** 服务器参数。 */
  serverParameters?: mongo.Document;
  /** 命令是否成功，`1` 表示成功。 */
  ok?: number;
};

type ExplainIgnoredOp = 'countDocuments';

type ExplainFindAndModifyOp =
  | 'findOneAndUpdate'
  | 'findByIdAndUpdate'
  | 'findOneAndDelete'
  | 'findByIdAndDelete'
  | 'findOneAndReplace';

type ExplainUnsupportedOp = 'estimatedDocumentCount' | 'replaceOne';

type QueryExecResult<
  Op extends string,
  IsExplain extends boolean,
  Result,
> = IsExplain extends unknown
  ? [IsExplain] extends [false]
    ? Result
    : Op extends ExplainUnsupportedOp
      ? never
      : Op extends ExplainIgnoredOp
        ? Result
        : Op extends ExplainFindAndModifyOp
          ? Result extends { value: unknown; ok: unknown }
            ? undefined
            : null
          : QueryExplainResult
  : never;

export type QueryExplainFlag<Opts, Current extends boolean> = 'explain' extends keyof Opts
  ? [Opts['explain']] extends [undefined]
    ? false
    : Opts['explain'] extends infer Flag
      ? Flag extends unknown
        ? [Flag] extends [undefined]
          ? Current
          : [Flag] extends [false | null]
            ? false
            : true
        : never
      : never
  : Current;

/** `explain` 为 `boolean` 时，执行结果同时可能是文档和执行计划。 */
type ExplainAwareResult<Flag extends boolean, Result> = Flag extends unknown
  ? [Flag] extends [false]
    ? Result
    : [Flag] extends [true]
      ? QueryExplainResult
      : QueryExplainResult | Result
  : never;

/**
 * `includeResultMetadata: true` 返回 ModifyResult；`boolean` 时两种结果都可能。
 * 未传或 `false` 仍返回文档。
 */
type MetadataAwareQueryResult<Opts, Meta, Doc> =
  'includeResultMetadata' extends keyof Opts
    ? Opts['includeResultMetadata'] extends infer Flag
      ? Flag extends unknown
        ? [Flag] extends [true]
          ? Meta
          : [Flag] extends [false | undefined]
            ? Doc
            : Meta | Doc
        : never
      : never
    : Doc;

/** `upsert` 且返回新文档时，未开 metadata 的结果不含 `null`。 */
type ModifyDocResult<
  Opts,
  IsLean extends boolean,
  Selected,
  Schemas extends Record<string, unknown>,
> = [Opts extends { upsert: true } & ReturnsNewDoc ? true : false] extends [true]
  ? QueryDocResult<IsLean, Selected, Schemas, false>
  : QueryDocResult<IsLean, Selected, Schemas>;

/** `where(path)` 记下的当前路径；尚未指定时为 `never`。 */
type ActiveWherePath<CurrentPath extends string> = [CurrentPath] extends [never]
  ? never
  : CurrentPath;

/** mongoose 的 `lean` 为 `true` 或 lean 选项对象时返回普通对象。 */
type LeanTruthy = true | LeanOptions;

/** 展开查询结果字段，hover 直接看到文档取值。 */
type ShowDoc<T> = { [K in keyof T]: T[K] } & {};

type HydratedRaw<Hydrated> = Hydrated extends {
  readonly [mongooseDocumentBrand]: { raw: infer Raw };
}
  ? Raw
  : Hydrated;

type QueryHydratedDoc<Selected, Schemas extends Record<string, unknown>> = ShowDoc<
  QueryDocument<Selected>
> &
  MongooseDocument<Selected, Schemas>;

type QueryFindResult<
  IsLean extends boolean,
  Selected,
  Schemas extends Record<string, unknown>,
> = IsLean extends unknown
  ? IsLean extends true
    ? Selected[]
    : Array<QueryHydratedDoc<Selected, Schemas>>
  : never;

/** 未投影的 Model 查询：schema lean 时返回 Lean，否则返回带 Schema 的 Hydrated。 */
type ModelFindResult<
  HasSchemaLean extends SchemaLeanMode,
  Hydrated,
  Lean,
> = HasSchemaLean extends true
  ? Lean[]
  : Array<ShowDoc<QueryDocument<HydratedRaw<Hydrated>>> & Hydrated>;

type ModelFindOneResult<
  HasSchemaLean extends SchemaLeanMode,
  Hydrated,
  Lean,
> = HasSchemaLean extends true
  ? Lean | null
  : (ShowDoc<QueryDocument<HydratedRaw<Hydrated>>> & Hydrated) | null;

type QueryDocResult<
  IsLean extends boolean,
  Selected,
  Schemas extends Record<string, unknown>,
  Nullable extends boolean = true,
> = IsLean extends unknown
  ? IsLean extends true
    ? Nullable extends true
      ? Selected | null
      : Selected
    : Nullable extends true
      ? QueryHydratedDoc<Selected, Schemas> | null
      : QueryHydratedDoc<Selected, Schemas>
  : never;

type CursorItem<
  IsLean extends boolean,
  Selected,
  Schemas extends Record<string, unknown>,
> = IsLean extends unknown
  ? IsLean extends true
    ? Selected
    : QueryHydratedDoc<Selected, Schemas>
  : never;

type LeanAwareSelected<
  IsLean extends boolean,
  HydratedSelected,
  LeanSelected,
> = IsLean extends unknown
  ? IsLean extends true
    ? LeanSelected
    : HydratedSelected
  : never;

type ModifyResultValue<
  IsLean extends boolean,
  Selected,
  Schemas extends Record<string, unknown>,
> = IsLean extends unknown
  ? IsLean extends true
    ? Selected
    : QueryHydratedDoc<Selected, Schemas>
  : never;

type ProjectionThenSelect<Doc, Opts, Projection = {}> = ApplyProjection<
  Doc,
  ProjectionThenSelectSpec<Projection, Opts>
>;

type SelectThenProjection<Doc, Opts, Projection = {}> = ApplyProjection<
  Doc,
  SelectThenProjectionSpec<Projection, Opts>
>;

type CommonSelectedKeys<Left, Right> = Extract<keyof Left & keyof Right, string>;

/**
 * `setOptions` 按 `Object.keys` 顺序调用 `projection` / `select`。
 * 两者都在时，只保留两种顺序都会留下的字段。
 */
type QuerySelectedFromOpts<Doc, Opts, Projection = {}> =
  IsPresentOption<OptionProjectionValue<Opts>> extends true
    ? IsPresentOption<OptionSelectValue<Opts>> extends true
      ? Pick<
          ProjectionThenSelect<Doc, Opts, Projection>,
          CommonSelectedKeys<
            ProjectionThenSelect<Doc, Opts, Projection>,
            SelectThenProjection<Doc, Opts, Projection>
          > &
            keyof ProjectionThenSelect<Doc, Opts, Projection>
        >
      : ProjectionThenSelect<Doc, Opts, Projection>
    : ApplyProjection<Doc, QueryProjectionFromOpts<Projection, Opts>>;

type FindAndCountResult<
  Result,
  IsLean extends boolean,
  Selected,
  Schemas extends Record<string, unknown>,
> = Result extends readonly unknown[]
  ? Result
  : IsLean extends unknown
    ? IsLean extends true
      ? Selected[]
      : Array<QueryHydratedDoc<Selected, Schemas>>
    : never;

/**
 * mongoose 9 默认拒绝数组更新，因为 pipeline 不会按 Schema cast。
 * 传入 pipeline 时必须显式打开 `updatePipeline: true`。
 */
type WithPipelineUpdateOption<U, Opts> = [U] extends [readonly unknown[]]
  ? Opts & { updatePipeline: true }
  : Opts;

type UpdateOptionArgs<U, Opts> = [U] extends [readonly unknown[]]
  ? [options: Opts & { updatePipeline: true }]
  : [options?: Opts | null];

type DocOf<Raw> = QueryDocument<Raw>;

/** 构造 / hydrate 后的文档：已补上的字段保持确定类型，其余路径在 Document 上是 `T | undefined`。 */
type InitDocShape<Raw, Init> = QueryDocument<
  Init & {
    [K in keyof Raw as K extends keyof Init ? never : K]?: Raw[K];
  }
>;

type CheckPopulateItem<Item, Lean> = [Item] extends [Lean]
  ? unknown
  : Item extends { save: (...args: never[]) => unknown }
    ? unknown
    : never;

type CheckPopulateDocs<Docs, Lean> = Docs extends readonly (infer Item)[]
  ? CheckPopulateItem<Item, Lean>
  : CheckPopulateItem<Docs, Lean>;

/** `insertMany({ lean: true })` 不 cast、不补 default / timestamps，只保证补上 `_id`。 */
type InsertManyLeanDoc<Raw, T> = T & {
  _id: T extends { _id: infer Id }
    ? Id
    : Raw extends { _id: infer Id }
      ? Id
      : mongo.ObjectId;
};

type InsertManyLeanResult<Raw, T> = T extends readonly (infer Item)[]
  ? InsertManyLeanDoc<Raw, Item>[]
  : InsertManyLeanDoc<Raw, T>[];

type InsertManyLeanFlag<Opts> = 'lean' extends keyof Opts
  ? Opts['lean'] extends infer Lean
    ? Lean extends unknown
      ? [Lean] extends [undefined | false | null]
        ? false
        : true
      : never
    : never
  : false;

type InsertManyRawFlag<Opts> = 'rawResult' extends keyof Opts
  ? Opts['rawResult'] extends infer Flag
    ? Flag extends unknown
      ? [Flag] extends [true]
        ? true
        : [Flag] extends [false | undefined]
          ? false
          : boolean
      : never
    : never
  : false;

type InsertManyOptionResult<Raw, Hydrated, T, Opts> =
  InsertManyRawFlag<Opts> extends infer RawFlag
    ? InsertManyLeanFlag<Opts> extends infer LeanFlag
      ? RawFlag extends unknown
        ? LeanFlag extends unknown
          ? [RawFlag] extends [true]
            ? [LeanFlag] extends [true]
              ? mongo.InsertManyResult<
                  InsertManyLeanDoc<Raw, T extends readonly (infer Item)[] ? Item : T>
                >
              : [LeanFlag] extends [false]
                ? mongo.InsertManyResult<Hydrated>
                : | mongo.InsertManyResult<
                      InsertManyLeanDoc<Raw, T extends readonly (infer Item)[] ? Item : T>
                    >
                  | mongo.InsertManyResult<Hydrated>
            : [RawFlag] extends [false]
              ? [LeanFlag] extends [true]
                ? InsertManyLeanResult<Raw, T>
                : [LeanFlag] extends [false]
                  ? Hydrated[]
                  : Hydrated[] | InsertManyLeanResult<Raw, T>
              : | Hydrated[]
                | InsertManyLeanResult<Raw, T>
                | mongo.InsertManyResult<Hydrated>
                | mongo.InsertManyResult<
                    InsertManyLeanDoc<Raw, T extends readonly (infer Item)[] ? Item : T>
                  >
          : never
        : never
      : never
    : never;

type CreateAggregateResult<Opts, Hydrated> = 'aggregateErrors' extends keyof Opts
  ? Opts['aggregateErrors'] extends infer Flag
    ? Flag extends unknown
      ? [Flag] extends [true]
        ? (Hydrated | Error)[]
        : [Flag] extends [false | undefined]
          ? Hydrated[]
          : Hydrated[] | (Hydrated | Error)[]
      : never
    : never
  : Hydrated[];

/** lean 查询投影落在 Lean 文档上，hydrate 查询落在 `DocOf<Raw>` 上。 */
/** `defaults: false` 的 hydrate 结果不补 default / 普通数组，子文档数组仍在，且仍是 Document。 */
type DefaultsOffDoc<Raw, Schemas extends Record<string, unknown>> = QueryDocument<
  DefaultsOffOutput<Raw, Schemas>
>;

type MongooseHydrateOptions = HydrateOptions & {
  /** 是否补默认值。`false` 时不补 default。 */
  defaults?: boolean | null;
};

type HydrateInitResult<Raw, Schemas extends Record<string, unknown>, T, Opts> =
  QueryDefaultsFlag<Opts, true> extends infer Flag
    ? Flag extends unknown
      ? [Flag] extends [false]
        ? MongooseHydrateDefaultsOffResult<DocOf<Raw>, Schemas, T>
        : MongooseInitResult<DocOf<Raw>, Schemas, T, false>
      : never
    : never;

type HydrateResultDoc<
  Raw,
  Schemas extends Record<string, unknown>,
  T,
  Opts,
> = InitDocShape<Raw, HydrateInitResult<Raw, Schemas, T, Opts>>;

type LeanAwareDoc<
  IsLean extends boolean,
  Raw,
  Lean,
  ApplyDefaults extends boolean = true,
  Schemas extends Record<string, unknown> = {},
> = IsLean extends unknown
  ? ApplyDefaults extends unknown
    ? IsLean extends true
      ? Lean
      : ApplyDefaults extends false
        ? DefaultsOffDoc<Raw, Schemas>
        : DocOf<Raw>
    : never
  : never;

type WriteOf<Raw, Schemas extends Record<string, unknown>> = MongooseCreate<Raw, Schemas>;

type UpdateOf<Raw, Schemas extends Record<string, unknown>> = MongooseUpdate<
  DocOf<Raw>,
  WriteOf<Raw, Schemas>
>;

type UpdateOperatorsInput<Raw, Schemas extends Record<string, unknown>> = {
  [
    K in keyof MongooseUpdateOperators<DocOf<Raw>, WriteOf<Raw, Schemas>>
  ]: MongooseUpdateOperators<DocOf<Raw>, WriteOf<Raw, Schemas>>[K];
} & {};

type ReportInvalidUpdate<Raw, Schemas extends Record<string, unknown>, U, Checked> = {
  [K in keyof U]: K extends keyof UpdateOperatorsInput<Raw, Schemas>
    ? K extends keyof Checked
      ? Checked[K]
      : never
    : never;
};

export type StrictUpdateArg<
  Raw,
  Schemas extends Record<string, unknown>,
  U,
> = U extends readonly unknown[]
  ? UpdateOf<Raw, Schemas> & U & StrictUpdate<Raw, Schemas, U>
  : UpdateOperatorsInput<Raw, Schemas> &
      U &
      RequireUpdateOperator<Raw, Schemas> &
      ReportInvalidUpdate<Raw, Schemas, U, StrictUpdate<Raw, Schemas, U>>;

type RequireUpdateOperator<Raw, Schemas extends Record<string, unknown>> = {
  [K in keyof UpdateOperatorsInput<Raw, Schemas>]-?: Required<
    Pick<UpdateOperatorsInput<Raw, Schemas>, K>
  > &
    Partial<Omit<UpdateOperatorsInput<Raw, Schemas>, K>>;
}[keyof UpdateOperatorsInput<Raw, Schemas>];

/** MongoDB `distinct` 会展开数组字段，并丢掉缺失字段带来的 `undefined`。 */
type DistinctValue<T> = T extends undefined
  ? never
  : T extends readonly (infer Item)[]
    ? Item
    : T;

type DistinctResult<Doc, Path extends DocumentPath<Doc>> = DistinctValue<
  PathValue<Doc, Path>
>[];

type ReplacementOf<Raw, Schemas extends Record<string, unknown>> = MongooseReplacement<
  DocOf<Raw>,
  WriteOf<Raw, Schemas>
>;

type SchemasOfHydrated<Hydrated> = Hydrated extends {
  readonly [mongooseDocumentBrand]: { schemas: infer Schemas };
}
  ? Schemas extends Record<string, unknown>
    ? Schemas
    : Record<string, AnyField>
  : Record<string, AnyField>;

/**
 * 查找条件。
 * 先交上 `MongooseFilter`，IDE 才能在 `find({ })` 里补全字段和算子，并看到字段类型。
 * `CheckFilter` 负责拦住未知键和非法值；已知字段失败时按键回退到期望类型，避免报错变成 `never`。
 */
type StrictFilter<Doc, F, Schemas extends Record<string, unknown>> = MongooseFilterHint<
  Doc,
  F
> &
  ReportInvalidFilter<Doc, CheckFilter<Doc, F>> &
  ReportInvalidAdditionalFilter<
    Doc,
    CheckAdditionalFilter<Schemas, F>,
    CheckFilter<Doc, F>
  >;

type GeoPoint = readonly [number, number] | { type: string; coordinates: unknown };

type PopulateArg<Doc> =
  | DocumentPath<Doc>
  | readonly DocumentPath<Doc>[]
  | {
      /** 要填充的路径。 */
      path: DocumentPath<Doc>;
      /** 关联文档投影。 */
      select?: string | Record<string, unknown>;
      /** 关联文档过滤条件。 */
      match?: Record<string, unknown>;
      /** 关联模型名。 */
      model?: string;
    };

type ReturnsNewDoc = { returnDocument: 'after' };

/** Query 链上的结果状态。链式方法只改其中变化的字段。 */
export type QueryState<
  Result = unknown,
  Op extends string = 'find',
  Lean extends boolean = false,
  Selected = unknown,
  HasSort extends boolean = false,
  HasLimit extends boolean = false,
  HasDefaultSort extends boolean = false,
  SchemaLean extends SchemaLeanMode = false,
  Projection = {},
  CurrentPath extends string = never,
  Explain extends boolean = false,
  ApplyDefaults extends boolean = true,
> = {
  /** 当前查询的返回类型。 */
  result: Result;
  /** 当前查询操作名。 */
  op: Op;
  /** 是否按 lean 返回普通对象。 */
  lean: Lean;
  /** 投影后的文档形状。 */
  selected: Selected;
  /** 是否已经设置排序。 */
  hasSort: HasSort;
  /** 是否已经设置 limit。 */
  hasLimit: HasLimit;
  /** 模型是否声明了 defaultSort。 */
  hasDefaultSort: HasDefaultSort;
  /** schema 上的 lean 配置。 */
  schemaLean: SchemaLean;
  /** 当前投影。 */
  projection: Projection;
  /** `where()` 选定的当前路径。 */
  currentPath: CurrentPath;
  /** 是否打开 explain。 */
  explain: Explain;
  /** 是否补默认值。 */
  applyDefaults: ApplyDefaults;
};

/** `MongooseQuery` 的 State 约束：各字段取最宽类型，避免默认参数把链式状态卡死。 */
type QueryStateConstraint = QueryState<
  unknown,
  string,
  boolean,
  unknown,
  boolean,
  boolean,
  boolean,
  SchemaLeanMode,
  unknown,
  string,
  boolean,
  boolean
>;

export type MongooseQuery<
  Raw,
  Hydrated,
  Lean,
  Schemas extends Record<string, unknown> = SchemasOfHydrated<Hydrated>,
  State extends QueryStateConstraint = QueryState<DocOf<Raw>, 'find', false, DocOf<Raw>>,
> = Omit<
  QueryWithHelpers<State['result'], Hydrated, {}, Raw, State['op'], {}, Lean>,
  LooseQueryKeys
> & {
  /**
   * 用 `$and` 合并一组条件。
   * @param filters 一组查找条件，每一项都只接受当前模型路径
   */
  and<const F extends readonly object[]>(
    filters: F & { [K in keyof F]: StrictFilter<DocOf<Raw>, F[K], Schemas> },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 用 `$or` 合并一组条件。
   * @param filters 一组查找条件，每一项都只接受当前模型路径
   */
  or<const F extends readonly object[]>(
    filters: F & { [K in keyof F]: StrictFilter<DocOf<Raw>, F[K], Schemas> },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 用 `$nor` 合并一组条件。
   * @param filters 一组查找条件，每一项都只接受当前模型路径
   */
  nor<const F extends readonly object[]>(
    filters: F & { [K in keyof F]: StrictFilter<DocOf<Raw>, F[K], Schemas> },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 指定当前路径，或直接写入查找条件。后续 `equals` / `gt` 等会作用在该路径上。
   * @param path 当前模型上的文档路径
   * @param value 该路径的对象条件：算子对象，或子文档 / 数组元素上的嵌套过滤
   */
  where<
    const Path extends DocumentPath<DocOf<Raw>>,
    const V extends MongooseObjectCondition<DocOf<Raw>, Path>,
  >(
    path: Path,
    value: ShowCondition<MongooseObjectCondition<DocOf<Raw>, Path>> &
      ReportInvalidCondition<
        MongooseCondition<DocOf<Raw>, Path>,
        CheckCondition<DocOf<Raw>, Path, V>,
        CheckAdditionalFilterPath<Schemas, Path, V>
      >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      Path,
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 指定当前路径，或直接写入查找条件。后续 `equals` / `gt` 等会作用在该路径上。
   * @param path 当前模型上的文档路径
   * @param value 该路径的条件或等值；省略时只选定路径
   */
  where<
    const Path extends DocumentPath<DocOf<Raw>>,
    const V extends MongooseCondition<DocOf<Raw>, Path>,
  >(
    path: Path,
    value?: V &
      CheckCondition<DocOf<Raw>, Path, V> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      Path,
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 指定当前路径，或直接写入查找条件。后续 `equals` / `gt` 等会作用在该路径上。
   * @param filter 查找条件，只接受当前模型路径
   */
  where<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /** 指定当前路径，或直接写入查找条件。后续 `equals` / `gt` 等会作用在该路径上。 */
  where(): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 当前路径等于给定值。须先调用 `where(path)`。
   * @param value 当前路径的等值
   */
  equals<const V>(
    value: [ActiveWherePath<State['currentPath']>] extends [never]
      ? never
      : V &
          MongooseEquality<
            DocOf<Raw>,
            ActiveWherePath<State['currentPath']> & DocumentPath<DocOf<Raw>>
          > &
          CheckAdditionalFilterPath<Schemas, ActiveWherePath<State['currentPath']>, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值大于给定值。可先 `where(path)`，也可同时传入路径和值。
   * @param path 当前模型上的文档路径
   * @param value 比较下界，路径值必须大于该值
   */
  gt<const Path extends NumericPath<DocOf<Raw>> | DocumentPath<DocOf<Raw>>, const V>(
    path: Path,
    value: V &
      MongooseEquality<DocOf<Raw>, Path> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值大于给定值。可先 `where(path)`，也可同时传入路径和值。
   * @param value 比较下界，路径值必须大于该值
   */
  gt<const V>(
    value: [ActiveWherePath<State['currentPath']>] extends [never]
      ? never
      : V &
          MongooseEquality<
            DocOf<Raw>,
            ActiveWherePath<State['currentPath']> & DocumentPath<DocOf<Raw>>
          > &
          CheckAdditionalFilterPath<Schemas, ActiveWherePath<State['currentPath']>, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值大于等于给定值。可先 `where(path)`，也可同时传入路径和值。
   * @param path 当前模型上的文档路径
   * @param value 比较下界，路径值必须大于等于该值
   */
  gte<const Path extends DocumentPath<DocOf<Raw>>, const V>(
    path: Path,
    value: V &
      MongooseEquality<DocOf<Raw>, Path> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值大于等于给定值。可先 `where(path)`，也可同时传入路径和值。
   * @param value 比较下界，路径值必须大于等于该值
   */
  gte<const V>(
    value: [ActiveWherePath<State['currentPath']>] extends [never]
      ? never
      : V &
          MongooseEquality<
            DocOf<Raw>,
            ActiveWherePath<State['currentPath']> & DocumentPath<DocOf<Raw>>
          > &
          CheckAdditionalFilterPath<Schemas, ActiveWherePath<State['currentPath']>, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值小于给定值。可先 `where(path)`，也可同时传入路径和值。
   * @param path 当前模型上的文档路径
   * @param value 比较上界，路径值必须小于该值
   */
  lt<const Path extends DocumentPath<DocOf<Raw>>, const V>(
    path: Path,
    value: V &
      MongooseEquality<DocOf<Raw>, Path> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值小于给定值。可先 `where(path)`，也可同时传入路径和值。
   * @param value 比较上界，路径值必须小于该值
   */
  lt<const V>(
    value: [ActiveWherePath<State['currentPath']>] extends [never]
      ? never
      : V &
          MongooseEquality<
            DocOf<Raw>,
            ActiveWherePath<State['currentPath']> & DocumentPath<DocOf<Raw>>
          > &
          CheckAdditionalFilterPath<Schemas, ActiveWherePath<State['currentPath']>, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值小于等于给定值。可先 `where(path)`，也可同时传入路径和值。
   * @param path 当前模型上的文档路径
   * @param value 比较上界，路径值必须小于等于该值
   */
  lte<const Path extends DocumentPath<DocOf<Raw>>, const V>(
    path: Path,
    value: V &
      MongooseEquality<DocOf<Raw>, Path> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值小于等于给定值。可先 `where(path)`，也可同时传入路径和值。
   * @param value 比较上界，路径值必须小于等于该值
   */
  lte<const V>(
    value: [ActiveWherePath<State['currentPath']>] extends [never]
      ? never
      : V &
          MongooseEquality<
            DocOf<Raw>,
            ActiveWherePath<State['currentPath']> & DocumentPath<DocOf<Raw>>
          > &
          CheckAdditionalFilterPath<Schemas, ActiveWherePath<State['currentPath']>, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值不等于给定值。可先 `where(path)`，也可同时传入路径和值。
   * @param path 当前模型上的文档路径
   * @param value 不相等比较的取值
   */
  ne<const Path extends DocumentPath<DocOf<Raw>>, const V>(
    path: Path,
    value: V &
      MongooseEquality<DocOf<Raw>, Path> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值不等于给定值。可先 `where(path)`，也可同时传入路径和值。
   * @param value 不相等比较的取值
   */
  ne<const V>(
    value: [ActiveWherePath<State['currentPath']>] extends [never]
      ? never
      : V &
          MongooseEquality<
            DocOf<Raw>,
            ActiveWherePath<State['currentPath']> & DocumentPath<DocOf<Raw>>
          > &
          CheckAdditionalFilterPath<Schemas, ActiveWherePath<State['currentPath']>, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值落在给定列表中。可先 `where(path)`，也可同时传入路径和列表。
   * @param path 当前模型上的文档路径
   * @param value 候选值列表。数组字段可写元素值
   */
  in<const Path extends DocumentPath<DocOf<Raw>>, const V extends readonly unknown[]>(
    path: Path,
    value: V &
      readonly MongooseInValue<DocOf<Raw>, Path>[] & {
        [I in keyof V]: CheckAdditionalFilterPath<Schemas, Path, V[I]>;
      },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值落在给定列表中。可先 `where(path)`，也可同时传入路径和列表。
   * @param value 候选值列表。数组字段可写元素值
   */
  in<const V extends readonly unknown[]>(
    value: [ActiveWherePath<State['currentPath']>] extends [never]
      ? never
      : V &
          readonly MongooseInValue<
            DocOf<Raw>,
            ActiveWherePath<State['currentPath']> & DocumentPath<DocOf<Raw>>
          >[] & {
            [I in keyof V]: CheckAdditionalFilterPath<
              Schemas,
              ActiveWherePath<State['currentPath']>,
              V[I]
            >;
          },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值不在给定列表中。可先 `where(path)`，也可同时传入路径和列表。
   * @param path 当前模型上的文档路径
   * @param value 排除值列表。数组字段可写元素值
   */
  nin<const Path extends DocumentPath<DocOf<Raw>>, const V extends readonly unknown[]>(
    path: Path,
    value: V &
      readonly MongooseInValue<DocOf<Raw>, Path>[] & {
        [I in keyof V]: CheckAdditionalFilterPath<Schemas, Path, V[I]>;
      },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径值不在给定列表中。可先 `where(path)`，也可同时传入路径和列表。
   * @param value 排除值列表。数组字段可写元素值
   */
  nin<const V extends readonly unknown[]>(
    value: [ActiveWherePath<State['currentPath']>] extends [never]
      ? never
      : V &
          readonly MongooseInValue<
            DocOf<Raw>,
            ActiveWherePath<State['currentPath']> & DocumentPath<DocOf<Raw>>
          >[] & {
            [I in keyof V]: CheckAdditionalFilterPath<
              Schemas,
              ActiveWherePath<State['currentPath']>,
              V[I]
            >;
          },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 数组路径包含给定的全部元素。可先 `where(path)`，也可同时传入路径和列表。
   * @param path 当前模型上的文档路径
   * @param value 数组必须包含的元素列表
   */
  all<const Path extends ArrayPath<DocOf<Raw>>, const V extends readonly unknown[]>(
    path: Path,
    value: V &
      (NonNullable<PathValue<DocOf<Raw>, Path>> extends readonly (infer Item)[]
        ? readonly MongooseEquality<{ elem: Item }, 'elem'>[]
        : never) & {
        [I in keyof V]: CheckAdditionalFilterPath<Schemas, `${Path}.${bigint}`, V[I]>;
      },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 数组路径包含给定的全部元素。可先 `where(path)`，也可同时传入路径和列表。
   * @param value 数组必须包含的元素列表
   */
  all<const V extends readonly unknown[]>(
    value: [ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>] extends [never]
      ? never
      : V &
          (NonNullable<
            PathValue<
              DocOf<Raw>,
              ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>
            >
          > extends readonly (infer Item)[]
            ? readonly MongooseEquality<{ elem: Item }, 'elem'>[]
            : never) & {
            [I in keyof V]: CheckAdditionalFilterPath<
              Schemas,
              `${ActiveWherePath<State['currentPath']>}.${bigint}`,
              V[I]
            >;
          },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 数组中至少有一个元素满足条件。可先 `where(path)`，也可同时传入路径和条件。
   * @param path 当前模型上的文档路径
   * @param value 数组元素条件
   */
  elemMatch<const Path extends ArrayPath<DocOf<Raw>>, const V extends object>(
    path: Path,
    value: V &
      CheckElemMatch<DocOf<Raw>, Path, V> &
      CheckAdditionalFilterPath<Schemas, `${Path}.0`, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 数组中至少有一个元素满足条件。可先 `where(path)`，也可同时传入路径和条件。
   * @param value 数组元素条件
   */
  elemMatch<const V extends object>(
    value: [ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>] extends [never]
      ? never
      : V &
          CheckElemMatch<
            DocOf<Raw>,
            ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>,
            V
          > &
          CheckAdditionalFilterPath<
            Schemas,
            `${ActiveWherePath<State['currentPath']>}.0`,
            V
          >,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径存在或不存在。可先 `where(path)`，也可同时传入路径和布尔值。
   * @param path 当前模型上的文档路径
   * @param value `true` 表示路径存在，`false` 表示不存在
   */
  exists(
    path: DocumentPath<DocOf<Raw>>,
    value: boolean,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径存在或不存在。可先 `where(path)`，也可同时传入路径和布尔值。
   * @param value `true` 表示路径存在，`false` 表示不存在
   */
  exists(
    value: [ActiveWherePath<State['currentPath']>] extends [never] ? never : boolean,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径匹配正则。可先 `where(path)`，也可同时传入路径和正则。
   * @param path 当前模型上的文档路径
   * @param value 正则表达式或模式字符串
   */
  regex(
    path: DocumentPath<DocOf<Raw>>,
    value: string | RegExp,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 路径匹配正则。可先 `where(path)`，也可同时传入路径和正则。
   * @param value 正则表达式或模式字符串
   */
  regex(
    value: [ActiveWherePath<State['currentPath']>] extends [never]
      ? never
      : string | RegExp,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 数组路径的长度等于给定值。可先 `where(path)`，也可同时传入路径和长度。
   * @param path 当前模型上的文档路径
   * @param value 数组长度
   */
  size(
    path: ArrayPath<DocOf<Raw>>,
    value: number,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 数组路径的长度等于给定值。可先 `where(path)`，也可同时传入路径和长度。
   * @param value 数组长度
   */
  size(
    value: [ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>] extends [never]
      ? never
      : number,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 数值路径对除数取余等于余数。可先 `where(path)`，也可同时传入路径和 `[除数, 余数]`。
   * @param path 当前模型上的文档路径
   * @param value `[除数, 余数]`
   */
  mod(
    path: ModPath<DocOf<Raw>>,
    value: readonly [number, number],
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 数值路径对除数取余等于余数。可先 `where(path)`，也可同时传入路径和 `[除数, 余数]`。
   * @param value `[除数, 余数]`
   */
  mod(
    value: [ActiveWherePath<State['currentPath']> & ModPath<DocOf<Raw>>] extends [never]
      ? never
      : readonly [number, number],
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 数值路径对除数取余等于余数。可先 `where(path)`，也可同时传入路径和 `[除数, 余数]`。
   * @param divisor 除数
   * @param remainder 余数
   */
  mod(
    divisor: [ActiveWherePath<State['currentPath']> & ModPath<DocOf<Raw>>] extends [never]
      ? never
      : number,
    remainder: number,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 把查找条件合并进当前 Query。
   * @param filter 查找条件，只接受当前模型路径
   */
  merge<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 按 `$slice` 截取数组字段。可先 `where(path)`，也可同时传入路径和截取参数。
   * @param value 截取长度，或 `[跳过, 长度]`
   */
  slice(
    value: [ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>] extends [never]
      ? never
      : number | readonly number[],
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      SelectResult<
        State['result'],
        State['lean'],
        ApplyProjection<
          LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
          MergeSelectProjection<
            State['projection'],
            {
              [K in ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>]: {
                $slice: 1;
              };
            }
          >
        >,
        Schemas
      >,
      State['op'],
      State['lean'],
      ApplyProjection<
        LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
        MergeSelectProjection<
          State['projection'],
          {
            [K in ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>]: {
              $slice: 1;
            };
          }
        >
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      MergeSelectProjection<
        State['projection'],
        {
          [K in ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>]: {
            $slice: 1;
          };
        }
      >,
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 按 `$slice` 截取数组字段。可先 `where(path)`，也可同时传入路径和截取参数。
   * @param path 当前模型上的文档路径
   * @param value 截取长度，或 `[跳过, 长度]`
   */
  slice<const Path extends ArrayPath<DocOf<Raw>>>(
    path: Path,
    value: number | readonly number[],
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      SelectResult<
        State['result'],
        State['lean'],
        ApplyProjection<
          LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
          MergeSelectProjection<State['projection'], { [K in Path]: { $slice: 1 } }>
        >,
        Schemas
      >,
      State['op'],
      State['lean'],
      ApplyProjection<
        LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
        MergeSelectProjection<State['projection'], { [K in Path]: { $slice: 1 } }>
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      MergeSelectProjection<State['projection'], { [K in Path]: { $slice: 1 } }>,
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 读取当前更新里的 `$set` 或顶层字段。尚未写入时返回 `undefined`。
   * 返回写入形状，不会 cast 成读出类型。
   * @param path 当前模型上的更新路径
   */
  get<Path extends UpdatePath<DocOf<Raw>>>(
    path: Path,
  ):
    | MongooseSetValue<DocOf<Raw>, WriteOf<Raw, SchemasOfHydrated<Hydrated>>, Path>
    | undefined;
  /**
   * 写入更新字段，等价于 `$set`。只接受当前模型路径。
   * @param path 当前模型上的更新路径
   * @param value 该路径的写入值
   */
  set<const Path extends UpdatePath<DocOf<Raw>>, const V>(
    path: Path,
    value: MongooseSetValue<DocOf<Raw>, WriteOf<Raw, SchemasOfHydrated<Hydrated>>, Path> &
      V &
      StrictSetPath<Raw, SchemasOfHydrated<Hydrated>, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 写入更新字段，等价于 `$set`。只接受当前模型路径。
   * @param values 要写入的字段表
   */
  set<
    const V extends MongooseSetFields<
      DocOf<Raw>,
      WriteOf<Raw, SchemasOfHydrated<Hydrated>>
    >,
  >(
    values: V &
      MongooseSetFields<DocOf<Raw>, WriteOf<Raw, SchemasOfHydrated<Hydrated>>> &
      StrictSetValues<Raw, SchemasOfHydrated<Hydrated>, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 按参数形态拆开重载：`MongooseSortArg` 含裸 `string`，合成一个参数时对象字段和字符串 token 都补全不出来。
   * 空数组 `[]` 单独成重载，避免推成 `never[]` 后被当成已排序。
   */
  /** 设置排序。可传字段对象、排序字符串、`[路径, 方向]` 列表或 `Map`。空数组或 `null` 表示清除排序。 */
  sort(): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasSort'] extends true ? State['hasDefaultSort'] : false,
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 设置排序。可传字段对象、排序字符串、`[路径, 方向]` 列表或 `Map`。空数组或 `null` 表示清除排序。
   * @param arg 排序字段对象、排序字符串、路径列表或 `Map`。空数组或 `null` 表示清除排序
   */
  sort<const Arg extends string>(
    arg: MongooseSortToken<DocOf<Raw>> | (Arg & CheckSort<DocOf<Raw>, Arg>),
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      true,
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 设置排序。可传字段对象、排序字符串、`[路径, 方向]` 列表或 `Map`。空数组或 `null` 表示清除排序。
   * @param arg 排序字段对象、排序字符串、路径列表或 `Map`。空数组或 `null` 表示清除排序
   */
  sort<const Arg extends ReadonlyMap<string, unknown>>(
    arg: Arg & CheckSort<DocOf<Raw>, Arg>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      true,
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 设置排序。可传字段对象、排序字符串、`[路径, 方向]` 列表或 `Map`。空数组或 `null` 表示清除排序。
   * @param arg 排序字段对象、排序字符串、路径列表或 `Map`。空数组或 `null` 表示清除排序
   */
  sort(
    arg: readonly [],
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      false,
      State['hasLimit'],
      false,
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 设置排序。可传字段对象、排序字符串、`[路径, 方向]` 列表或 `Map`。空数组或 `null` 表示清除排序。
   * @param arg 排序字段对象、排序字符串、路径列表或 `Map`。空数组或 `null` 表示清除排序
   */
  sort<const Arg extends readonly unknown[]>(
    arg: MongooseSortList<DocOf<Raw>> & CheckSort<DocOf<Raw>, Arg>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      IsEmptySort<Arg> extends true ? false : true,
      State['hasLimit'],
      IsEmptySort<Arg> extends true ? false : State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 设置排序。可传字段对象、排序字符串、`[路径, 方向]` 列表或 `Map`。空数组或 `null` 表示清除排序。
   * @param arg 排序字段对象、排序字符串、路径列表或 `Map`。空数组或 `null` 表示清除排序
   */
  sort<const Arg extends object>(
    arg: MongooseSort<DocOf<Raw>> & CheckSort<DocOf<Raw>, Arg>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      IsEmptySort<Arg> extends true ? false : true,
      State['hasLimit'],
      IsEmptySort<Arg> extends true ? false : State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 设置排序。可传字段对象、排序字符串、`[路径, 方向]` 列表或 `Map`。空数组或 `null` 表示清除排序。
   * @param arg 排序字段对象、排序字符串、路径列表或 `Map`。空数组或 `null` 表示清除排序
   */
  sort(
    arg: null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      false,
      State['hasLimit'],
      false,
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 限制返回条数。
   * @param val 最多返回的条数
   */
  limit(
    val: number,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      State['hasSort'],
      true,
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 跳过指定条数。
   * @param val 跳过的条数
   */
  skip(val: number): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 合并查询选项。投影、排序和 lean 会参与返回类型。
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  setOptions<const Opts extends QueryOpts<Raw> = {}>(
    options: Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      SelectResult<
        QueryLeanAfterOptions<
          Opts,
          State['lean'],
          State['schemaLean']
        > extends infer LeanFlag
          ? LeanFlag extends unknown
            ? [LeanFlag] extends [true]
              ? LeanResult<
                  State['result'],
                  QuerySelectedFromOpts<
                    LeanAwareDoc<
                      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                      Raw,
                      Lean,
                      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                      Schemas
                    >,
                    Opts,
                    State['projection']
                  >,
                  State['op']
                >
              : [LeanFlag] extends [false]
                ? HydratedResult<
                    State['result'],
                    QuerySelectedFromOpts<
                      LeanAwareDoc<
                        QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                        Raw,
                        Lean,
                        QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                        Schemas
                      >,
                      Opts,
                      State['projection']
                    >,
                    State['op'],
                    Schemas
                  >
                : | LeanResult<
                      State['result'],
                      QuerySelectedFromOpts<
                        LeanAwareDoc<true, Raw, Lean, State['applyDefaults'], Schemas>,
                        Opts,
                        State['projection']
                      >,
                      State['op']
                    >
                  | HydratedResult<
                      State['result'],
                      QuerySelectedFromOpts<
                        LeanAwareDoc<
                          false,
                          Raw,
                          Lean,
                          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                          Schemas
                        >,
                        Opts,
                        State['projection']
                      >,
                      State['op'],
                      Schemas
                    >
            : never
          : never,
        QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
        QuerySelectedFromOpts<
          LeanAwareDoc<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            Raw,
            Lean,
            QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
            Schemas
          >,
          Opts,
          State['projection']
        >,
        Schemas
      >,
      State['op'],
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      QuerySelectedFromOpts<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      QueryHasSort<State['hasDefaultSort'], Opts, State['hasSort']>,
      QueryHasLimit<Opts, State['hasLimit']>,
      QueryHasDefaultSort<State['hasDefaultSort'], Opts>,
      State['schemaLean'],
      QueryProjectionFromOpts<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 执行当前查找，并返回 `[文档列表, 总数]`。需要已有排序或 `limit`，或模型声明了 `defaultSort`。
   */
  findAndCount(
    this: CanFindAndCount<
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort']
    > extends true
      ? MongooseQuery<Raw, Hydrated, Lean, Schemas, State>
      : never,
  ): Promise<
    [
      ExplainAwareResult<
        State['explain'],
        FindAndCountResult<State['result'], State['lean'], State['selected'], Schemas>
      >,
      number,
    ]
  >;
  /**
   * 与 `sort()` 一样按字符串 / 数组 / 对象拆开，避免投影联合类型冲掉字段补全。
   */
  /**
   * 选择或排除字段。可传 `'title -_id'`、路径数组或投影对象。
   * @param arg 投影字符串、路径数组或投影对象
   */
  select<const Sel extends string>(
    arg: MongooseSelectToken<DocOf<Raw>> | (Sel & CheckSelect<DocOf<Raw>, Sel>),
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      SelectResult<
        State['result'],
        State['lean'],
        ApplyProjection<
          LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
          MergeSelectProjection<State['projection'], Sel>
        >,
        Schemas
      >,
      State['op'],
      State['lean'],
      ApplyProjection<
        LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
        MergeSelectProjection<State['projection'], Sel>
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      MergeSelectProjection<State['projection'], Sel>,
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 选择或排除字段。可传 `'title -_id'`、路径数组或投影对象。
   * @param arg 投影字符串、路径数组或投影对象
   */
  select<const Sel extends readonly unknown[]>(
    arg: readonly MongooseSelectToken<DocOf<Raw>>[] & CheckSelect<DocOf<Raw>, Sel>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      SelectResult<
        State['result'],
        State['lean'],
        ApplyProjection<
          LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
          MergeSelectProjection<State['projection'], Sel>
        >,
        Schemas
      >,
      State['op'],
      State['lean'],
      ApplyProjection<
        LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
        MergeSelectProjection<State['projection'], Sel>
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      MergeSelectProjection<State['projection'], Sel>,
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 选择或排除字段。可传 `'title -_id'`、路径数组或投影对象。
   * @param arg 投影字符串、路径数组或投影对象
   */
  select<const Sel extends object>(
    arg: MongooseProjection<DocOf<Raw>> & CheckSelect<DocOf<Raw>, Sel>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      SelectResult<
        State['result'],
        State['lean'],
        ApplyProjection<
          LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
          MergeSelectProjection<State['projection'], Sel>
        >,
        Schemas
      >,
      State['op'],
      State['lean'],
      ApplyProjection<
        LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
        MergeSelectProjection<State['projection'], Sel>
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      MergeSelectProjection<State['projection'], Sel>,
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 读取当前投影。与 mongoose 一致，无参时返回 `_fields`。
   * 带参的 `projection()` 会改写 Query 却返回投影对象，类型无法更新 `State['selected']`；
   * 严格入口不暴露该 setter，改投影用 `select()` 或 `setOptions({ projection })`。
   */
  /**
   * 读取当前投影。无参时与 mongoose 一样返回 `_fields`。改投影请用 `select()` 或 `setOptions({ projection })`。
   */
  projection(): MongooseProjection<DocOf<Raw>> | string | null;
  /**
   * 判断路径是否按包含投影选出。
   * @param path 当前模型上的文档路径
   */
  isPathSelectedInclusive(path: DocumentPath<DocOf<Raw>>): boolean;
  /** 读取当前查找条件。 */
  getFilter(): MongooseFilter<DocOf<Raw>>;
  /** 读取当前查找条件，与 `getFilter()` 相同。 */
  getQuery(): MongooseFilter<DocOf<Raw>>;
  /**
   * 替换当前查找条件。传入 `null` 会清空条件。
   * @param filter 查找条件，只接受当前模型路径
   */
  setQuery<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas> | null,
  ): void;
  /** 读取当前更新文档。尚未设置时返回 `null`。 */
  getUpdate(): UpdateOf<Raw, SchemasOfHydrated<Hydrated>> | null;
  /**
   * 替换当前更新文档。至少包含一个更新算子。
   * @param update 更新文档，至少包含一个更新算子
   */
  setUpdate<const U extends object>(
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
  ): void;
  /**
   * 结果为 `null` 时抛错，返回类型去掉 `null`。
   * @param err 结果为空时抛出的错误，或返回该错误的函数
   */
  orFail(
    err?: Error | (() => Error),
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      NonNullable<State['result']>,
      State['op'],
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /** 返回普通对象而不是 hydrated 文档。传 `false` 可关掉 lean。 */
  lean(): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      LeanResult<
        State['result'],
        ApplyProjection<Lean, State['projection']>,
        State['op']
      >,
      State['op'],
      true,
      ApplyProjection<Lean, State['projection']>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 返回普通对象而不是 hydrated 文档。传 `false` 可关掉 lean。
   * @param val `true` 或 lean 选项表示返回普通对象；`false` 表示返回 hydrated 文档
   */
  lean(
    val: true | LeanOptions,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      LeanResult<
        State['result'],
        ApplyProjection<Lean, State['projection']>,
        State['op']
      >,
      State['op'],
      true,
      ApplyProjection<Lean, State['projection']>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 返回普通对象而不是 hydrated 文档。传 `false` 可关掉 lean。
   * @param val `true` 或 lean 选项表示返回普通对象；`false` 表示返回 hydrated 文档
   */
  lean(
    val: false,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      HydratedResult<
        State['result'],
        ApplyProjection<
          LeanAwareDoc<false, Raw, Lean, State['applyDefaults'], Schemas>,
          State['projection']
        >,
        State['op'],
        Schemas
      >,
      State['op'],
      false,
      ApplyProjection<
        LeanAwareDoc<false, Raw, Lean, State['applyDefaults'], Schemas>,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 按条件查找多条文档。
   * @param filter 查找条件，只接受当前模型路径
   */
  find<const F extends object>(
    filter?: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryFindResult<State['lean'], State['selected'], Schemas>,
      'find',
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   */
  findOne<const F extends object>(
    filter?: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<State['lean'], State['selected'], Schemas>,
      'findOne',
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 查询选项。投影、排序和 lean 会参与返回类型
   */
  findOne<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: null | undefined,
    options: Opts &
      QueryOpts<Raw> & { lean: LeanTruthy } & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryFindOneSelected<Lean, State['projection'], null, Opts, true> | null,
      'findOne',
      true,
      QueryFindOneSelected<Lean, State['projection'], null, Opts, true>,
      QueryHasSort<State['hasDefaultSort'], Opts, State['hasSort']>,
      QueryHasLimit<Opts, State['hasLimit']>,
      QueryHasDefaultSort<State['hasDefaultSort'], Opts>,
      State['schemaLean'],
      QueryFindOneProjectionSpec<State['projection'], null, Opts, true>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   */
  findOne<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: null | undefined,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<State['lean'], State['selected'], Schemas>,
      'findOne',
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 查询选项。投影、排序和 lean 会参与返回类型
   */
  findOne<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: null | undefined,
    options: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
        QueryFindOneSelected<
          LeanAwareDoc<
            QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
            Raw,
            Lean,
            QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
            Schemas
          >,
          State['projection'],
          null,
          Opts,
          true
        >,
        Schemas
      >,
      'findOne',
      QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
      QueryFindOneSelected<
        LeanAwareDoc<
          QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        State['projection'],
        null,
        Opts,
        true
      >,
      QueryHasSort<State['hasDefaultSort'], Opts, State['hasSort']>,
      QueryHasLimit<Opts, State['hasLimit']>,
      QueryHasDefaultSort<State['hasDefaultSort'], Opts>,
      State['schemaLean'],
      QueryFindOneProjectionSpec<State['projection'], null, Opts, true>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 查询选项。投影、排序和 lean 会参与返回类型
   */
  findOne<
    const F extends object,
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options: Opts &
      QueryOpts<Raw> & { lean: LeanTruthy } & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryFindOneSelected<Lean, State['projection'], Proj, Opts, true> | null,
      'findOne',
      true,
      QueryFindOneSelected<Lean, State['projection'], Proj, Opts, true>,
      QueryHasSort<State['hasDefaultSort'], Opts, State['hasSort']>,
      QueryHasLimit<Opts, State['hasLimit']>,
      QueryHasDefaultSort<State['hasDefaultSort'], Opts>,
      State['schemaLean'],
      QueryFindOneProjectionSpec<State['projection'], Proj, Opts, true>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   */
  findOne<const F extends object, const Proj extends MongooseProjectionArg<DocOf<Raw>>>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        State['lean'],
        QueryFindOneSelected<
          LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
          State['projection'],
          Proj,
          {},
          false
        >,
        Schemas
      >,
      'findOne',
      State['lean'],
      QueryFindOneSelected<
        LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
        State['projection'],
        Proj,
        {},
        false
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryFindOneProjectionSpec<State['projection'], Proj, {}, false>,
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 查询选项。投影、排序和 lean 会参与返回类型
   */
  findOne<
    const F extends object,
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
        QueryFindOneSelected<
          LeanAwareDoc<
            QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
            Raw,
            Lean,
            QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
            Schemas
          >,
          State['projection'],
          Proj,
          Opts,
          true
        >,
        Schemas
      >,
      'findOne',
      QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
      QueryFindOneSelected<
        LeanAwareDoc<
          QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        State['projection'],
        Proj,
        Opts,
        true
      >,
      QueryHasSort<State['hasDefaultSort'], Opts, State['hasSort']>,
      QueryHasLimit<Opts, State['hasLimit']>,
      QueryHasDefaultSort<State['hasDefaultSort'], Opts>,
      State['schemaLean'],
      QueryFindOneProjectionSpec<State['projection'], Proj, Opts, true>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   */
  findById(
    id: IdValue<DocOf<Raw>>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<State['lean'], State['selected'], Schemas>,
      'findOne',
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param projection 投影，只接受当前模型路径
   * @param options 查询选项。投影、排序和 lean 会参与返回类型
   */
  findById<const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    projection: null | undefined,
    options: Opts &
      QueryOpts<Raw> & { lean: LeanTruthy } & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryFindOneSelected<Lean, State['projection'], null, Opts, true> | null,
      'findOne',
      true,
      QueryFindOneSelected<Lean, State['projection'], null, Opts, true>,
      QueryHasSort<State['hasDefaultSort'], Opts, State['hasSort']>,
      QueryHasLimit<Opts, State['hasLimit']>,
      QueryHasDefaultSort<State['hasDefaultSort'], Opts>,
      State['schemaLean'],
      QueryFindOneProjectionSpec<State['projection'], null, Opts, true>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param projection 投影，只接受当前模型路径
   */
  findById(
    id: IdValue<DocOf<Raw>>,
    projection: null | undefined,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<State['lean'], State['selected'], Schemas>,
      'findOne',
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param projection 投影，只接受当前模型路径
   * @param options 查询选项。投影、排序和 lean 会参与返回类型
   */
  findById<const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    projection: null | undefined,
    options: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
        QueryFindOneSelected<
          LeanAwareDoc<
            QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
            Raw,
            Lean,
            QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
            Schemas
          >,
          State['projection'],
          null,
          Opts,
          true
        >,
        Schemas
      >,
      'findOne',
      QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
      QueryFindOneSelected<
        LeanAwareDoc<
          QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        State['projection'],
        null,
        Opts,
        true
      >,
      QueryHasSort<State['hasDefaultSort'], Opts, State['hasSort']>,
      QueryHasLimit<Opts, State['hasLimit']>,
      QueryHasDefaultSort<State['hasDefaultSort'], Opts>,
      State['schemaLean'],
      QueryFindOneProjectionSpec<State['projection'], null, Opts, true>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param projection 投影，只接受当前模型路径
   * @param options 查询选项。投影、排序和 lean 会参与返回类型
   */
  findById<
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    id: IdValue<DocOf<Raw>>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options: Opts &
      QueryOpts<Raw> & { lean: LeanTruthy } & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryFindOneSelected<Lean, State['projection'], Proj, Opts, true> | null,
      'findOne',
      true,
      QueryFindOneSelected<Lean, State['projection'], Proj, Opts, true>,
      QueryHasSort<State['hasDefaultSort'], Opts, State['hasSort']>,
      QueryHasLimit<Opts, State['hasLimit']>,
      QueryHasDefaultSort<State['hasDefaultSort'], Opts>,
      State['schemaLean'],
      QueryFindOneProjectionSpec<State['projection'], Proj, Opts, true>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param projection 投影，只接受当前模型路径
   */
  findById<const Proj extends MongooseProjectionArg<DocOf<Raw>>>(
    id: IdValue<DocOf<Raw>>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        State['lean'],
        QueryFindOneSelected<
          LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
          State['projection'],
          Proj,
          {},
          false
        >,
        Schemas
      >,
      'findOne',
      State['lean'],
      QueryFindOneSelected<
        LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
        State['projection'],
        Proj,
        {},
        false
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryFindOneProjectionSpec<State['projection'], Proj, {}, false>,
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param projection 投影，只接受当前模型路径
   * @param options 查询选项。投影、排序和 lean 会参与返回类型
   */
  findById<
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    id: IdValue<DocOf<Raw>>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
        QueryFindOneSelected<
          LeanAwareDoc<
            QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
            Raw,
            Lean,
            QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
            Schemas
          >,
          State['projection'],
          Proj,
          Opts,
          true
        >,
        Schemas
      >,
      'findOne',
      QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
      QueryFindOneSelected<
        LeanAwareDoc<
          QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        State['projection'],
        Proj,
        Opts,
        true
      >,
      QueryHasSort<State['hasDefaultSort'], Opts, State['hasSort']>,
      QueryHasLimit<Opts, State['hasLimit']>,
      QueryHasDefaultSort<State['hasDefaultSort'], Opts>,
      State['schemaLean'],
      QueryFindOneProjectionSpec<State['projection'], Proj, Opts, true>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 统计匹配条件的文档数。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 查询选项
   */
  countDocuments<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter?: StrictFilter<DocOf<Raw>, F, Schemas>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      number,
      'countDocuments',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 用集合元数据估算文档数，不接受查找条件。
   * @param options 查询选项
   */
  estimatedDocumentCount<const Opts extends QueryOpts<Raw> = {}>(
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      number,
      'estimatedDocumentCount',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 返回指定路径的去重值。
   * @param field 当前模型上的文档路径
   * @param filter 查找条件，只接受当前模型路径
   * @param options 查询选项
   */
  distinct<
    Path extends DocumentPath<DocOf<Raw>>,
    const F extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    field: Path,
    filter?: StrictFilter<DocOf<Raw>, F, Schemas>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      DistinctResult<DocOf<Raw>, Path>,
      'distinct',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 更新一条文档。Query 上可只传更新文档，沿用当前条件。
   * @param update 更新文档，至少包含一个更新算子
   * @param options 更新选项。pipeline 更新必须带 `updatePipeline: true`
   */
  updateOne<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'updateOne',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 更新一条文档。Query 上可只传更新文档，沿用当前条件。
   * @param filter 查找条件，只接受当前模型路径
   * @param update 更新文档，至少包含一个更新算子
   * @param options 更新选项。pipeline 更新必须带 `updatePipeline: true`
   */
  updateOne<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'updateOne',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 更新所有匹配文档。Query 上可只传更新文档，沿用当前条件。
   * @param update 更新文档，至少包含一个更新算子
   * @param options 更新选项。pipeline 更新必须带 `updatePipeline: true`
   */
  updateMany<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'updateMany',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 更新所有匹配文档。Query 上可只传更新文档，沿用当前条件。
   * @param filter 查找条件，只接受当前模型路径
   * @param update 更新文档，至少包含一个更新算子
   * @param options 更新选项。pipeline 更新必须带 `updatePipeline: true`
   */
  updateMany<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'updateMany',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 删除一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 查询选项
   */
  deleteOne<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter?: StrictFilter<DocOf<Raw>, F, Schemas>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      mongo.DeleteResult,
      'deleteOne',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 删除所有匹配文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 查询选项
   */
  deleteMany<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter?: StrictFilter<DocOf<Raw>, F, Schemas>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      mongo.DeleteResult,
      'deleteMany',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 用整份文档替换一条记录。Query 上可只传替换文档，沿用当前条件。
   * @param replacement 替换用的整份写入文档
   * @param options 查询选项
   */
  replaceOne<
    const R extends ReplacementOf<Raw, SchemasOfHydrated<Hydrated>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    replacement: MongooseCreate<Raw, SchemasOfHydrated<Hydrated>> &
      StrictWrite<Raw, SchemasOfHydrated<Hydrated>, R>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'replaceOne',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 用整份文档替换一条记录。Query 上可只传替换文档，沿用当前条件。
   * @param filter 查找条件，只接受当前模型路径
   * @param replacement 替换用的整份写入文档
   * @param options 查询选项
   */
  replaceOne<
    const F extends object,
    const R extends ReplacementOf<Raw, SchemasOfHydrated<Hydrated>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: MongooseCreate<Raw, SchemasOfHydrated<Hydrated>> &
      StrictWrite<Raw, SchemasOfHydrated<Hydrated>, R>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'replaceOne',
      false,
      DocOf<Raw>,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并更新一条文档。
   * @param update 更新文档，至少包含一个更新算子
   * @param options 查询选项。`returnDocument` / `new` 会改变返回的是更新前还是更新后文档
   */
  findOneAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    options: WithPipelineUpdateOption<
      U,
      Opts &
        QueryOpts<Raw> &
        CheckQueryOpts<DocOf<Raw>, Opts> & {
          includeResultMetadata: boolean;
        }
    >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            ResolvedQueryUpdateProjection<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          ResolvedQueryUpdateProjection<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndUpdate',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      ResolvedQueryUpdateProjection<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryUpdateProjectionSpec<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并更新一条文档。
   * @param update 更新文档，至少包含一个更新算子
   * @param options 查询选项。`returnDocument` / `new` 会改变返回的是更新前还是更新后文档
   */
  findOneAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    options: WithPipelineUpdateOption<
      U,
      Opts &
        QueryOpts<Raw> &
        CheckQueryOpts<DocOf<Raw>, Opts> & { upsert: true } & ReturnsNewDoc
    >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            ResolvedQueryUpdateProjection<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          ResolvedQueryUpdateProjection<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas,
          false
        >
      >,
      'findOneAndUpdate',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      ResolvedQueryUpdateProjection<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryUpdateProjectionSpec<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并更新一条文档。
   * @param update 更新文档，至少包含一个更新算子
   * @param options 查询选项。`returnDocument` / `new` 会改变返回的是更新前还是更新后文档
   */
  findOneAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            ResolvedQueryUpdateProjection<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          ResolvedQueryUpdateProjection<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndUpdate',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      ResolvedQueryUpdateProjection<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryUpdateProjectionSpec<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并更新一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param update 更新文档，至少包含一个更新算子
   * @param options 查询选项。`returnDocument` / `new` 会改变返回的是更新前还是更新后文档
   */
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    options: WithPipelineUpdateOption<
      U,
      Opts &
        QueryOpts<Raw> &
        CheckQueryOpts<DocOf<Raw>, Opts> & {
          includeResultMetadata: boolean;
        }
    >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            ResolvedQueryUpdateProjection<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          ResolvedQueryUpdateProjection<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndUpdate',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      ResolvedQueryUpdateProjection<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryUpdateProjectionSpec<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并更新一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param update 更新文档，至少包含一个更新算子
   * @param options 查询选项。`returnDocument` / `new` 会改变返回的是更新前还是更新后文档
   */
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    options: WithPipelineUpdateOption<
      U,
      Opts &
        QueryOpts<Raw> &
        CheckQueryOpts<DocOf<Raw>, Opts> & { upsert: true } & ReturnsNewDoc
    >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            ResolvedQueryUpdateProjection<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          ResolvedQueryUpdateProjection<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas,
          false
        >
      >,
      'findOneAndUpdate',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      ResolvedQueryUpdateProjection<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryUpdateProjectionSpec<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并更新一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param update 更新文档，至少包含一个更新算子
   * @param options 查询选项。`returnDocument` / `new` 会改变返回的是更新前还是更新后文档
   */
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            ResolvedQueryUpdateProjection<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          ResolvedQueryUpdateProjection<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndUpdate',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      ResolvedQueryUpdateProjection<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryUpdateProjectionSpec<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并删除一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 查询选项
   */
  findOneAndDelete<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    options: Opts &
      QueryOpts<Raw> &
      CheckQueryOpts<DocOf<Raw>, Opts> & { includeResultMetadata: boolean },
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            QuerySelectedFromOpts<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          QuerySelectedFromOpts<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndDelete',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      QuerySelectedFromOpts<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryProjectionFromOpts<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并删除一条文档。
   * @param filter 查找条件，只接受当前模型路径
   */
  findOneAndDelete<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        State['lean'],
        ApplyProjection<
          LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
          State['projection']
        >,
        Schemas
      >,
      'findOneAndDelete',
      State['lean'],
      ApplyProjection<
        LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 查找并删除一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 查询选项
   */
  findOneAndDelete<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    options: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
            QuerySelectedFromOpts<
              LeanAwareDoc<
                QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
          QuerySelectedFromOpts<
            LeanAwareDoc<
              QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndDelete',
      QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
      QuerySelectedFromOpts<
        LeanAwareDoc<
          QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryProjectionFromOpts<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并用整份文档替换。
   * @param filter 查找条件，只接受当前模型路径
   * @param replacement 替换用的整份写入文档
   * @param options 查询选项
   */
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, SchemasOfHydrated<Hydrated>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: MongooseCreate<Raw, SchemasOfHydrated<Hydrated>> &
      StrictWrite<Raw, SchemasOfHydrated<Hydrated>, R>,
    options: Opts &
      QueryOpts<Raw> &
      CheckQueryOpts<DocOf<Raw>, Opts> & { includeResultMetadata: boolean },
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            QuerySelectedFromOpts<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          QuerySelectedFromOpts<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndReplace',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      QuerySelectedFromOpts<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryProjectionFromOpts<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并用整份文档替换。
   * @param filter 查找条件，只接受当前模型路径
   * @param replacement 替换用的整份写入文档
   * @param options 查询选项
   */
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, SchemasOfHydrated<Hydrated>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: MongooseCreate<Raw, SchemasOfHydrated<Hydrated>> &
      StrictWrite<Raw, SchemasOfHydrated<Hydrated>, R>,
    options: Opts &
      QueryOpts<Raw> &
      CheckQueryOpts<DocOf<Raw>, Opts> & { upsert: true } & ReturnsNewDoc,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            QuerySelectedFromOpts<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          QuerySelectedFromOpts<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas,
          false
        >
      >,
      'findOneAndReplace',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      QuerySelectedFromOpts<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryProjectionFromOpts<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 查找并用整份文档替换。
   * @param filter 查找条件，只接受当前模型路径
   * @param replacement 替换用的整份写入文档
   * @param options 查询选项
   */
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, SchemasOfHydrated<Hydrated>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: MongooseCreate<Raw, SchemasOfHydrated<Hydrated>> &
      StrictWrite<Raw, SchemasOfHydrated<Hydrated>, R>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            QuerySelectedFromOpts<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          QuerySelectedFromOpts<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndReplace',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      QuerySelectedFromOpts<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryProjectionFromOpts<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按 `_id` 查找并更新。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param update 更新文档，至少包含一个更新算子
   * @param options 查询选项。`returnDocument` / `new` 会改变返回的是更新前还是更新后文档
   */
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    options: WithPipelineUpdateOption<
      U,
      Opts &
        QueryOpts<Raw> &
        CheckQueryOpts<DocOf<Raw>, Opts> & {
          includeResultMetadata: boolean;
        }
    >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            ResolvedQueryUpdateProjection<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          ResolvedQueryUpdateProjection<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndUpdate',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      ResolvedQueryUpdateProjection<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryUpdateProjectionSpec<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按 `_id` 查找并更新。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param update 更新文档，至少包含一个更新算子
   * @param options 查询选项。`returnDocument` / `new` 会改变返回的是更新前还是更新后文档
   */
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    options: WithPipelineUpdateOption<
      U,
      Opts &
        QueryOpts<Raw> &
        CheckQueryOpts<DocOf<Raw>, Opts> & { upsert: true } & ReturnsNewDoc
    >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            ResolvedQueryUpdateProjection<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          ResolvedQueryUpdateProjection<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas,
          false
        >
      >,
      'findOneAndUpdate',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      ResolvedQueryUpdateProjection<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryUpdateProjectionSpec<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按 `_id` 查找并更新。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param update 更新文档，至少包含一个更新算子
   * @param options 查询选项。`returnDocument` / `new` 会改变返回的是更新前还是更新后文档
   */
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U & StrictUpdateArg<Raw, SchemasOfHydrated<Hydrated>, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            ResolvedQueryUpdateProjection<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          ResolvedQueryUpdateProjection<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndUpdate',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      ResolvedQueryUpdateProjection<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryUpdateProjectionSpec<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按 `_id` 查找并删除。
   * @param id 文档 `_id`
   * @param options 查询选项
   */
  findByIdAndDelete<const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    options: Opts &
      QueryOpts<Raw> &
      CheckQueryOpts<DocOf<Raw>, Opts> & { includeResultMetadata: boolean },
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
            QuerySelectedFromOpts<
              LeanAwareDoc<
                QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          QuerySelectedFromOpts<
            LeanAwareDoc<
              QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndDelete',
      QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
      QuerySelectedFromOpts<
        LeanAwareDoc<
          QueryLeanAfterOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryProjectionFromOpts<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 按 `_id` 查找并删除。
   * @param id 文档 `_id`
   */
  findByIdAndDelete(
    id: IdValue<DocOf<Raw>>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        State['lean'],
        ApplyProjection<
          LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
          State['projection']
        >,
        Schemas
      >,
      'findOneAndDelete',
      State['lean'],
      ApplyProjection<
        LeanAwareDoc<State['lean'], Raw, Lean, State['applyDefaults'], Schemas>,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 按 `_id` 查找并删除。
   * @param id 文档 `_id`
   * @param options 查询选项
   */
  findByIdAndDelete<const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    options: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
            QuerySelectedFromOpts<
              LeanAwareDoc<
                QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
                Raw,
                Lean,
                QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
                Schemas
              >,
              Opts,
              State['projection']
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
          QuerySelectedFromOpts<
            LeanAwareDoc<
              QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
              Raw,
              Lean,
              QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
              Schemas
            >,
            Opts,
            State['projection']
          >,
          Schemas
        >
      >,
      'findOneAndDelete',
      QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
      QuerySelectedFromOpts<
        LeanAwareDoc<
          QueryLeanAfterPassedOptions<Opts, State['lean'], State['schemaLean']>,
          Raw,
          Lean,
          QueryDefaultsAfterOptions<Opts, State['applyDefaults']>,
          Schemas
        >,
        Opts,
        State['projection']
      >,
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      QueryProjectionFromOpts<State['projection'], Opts>,
      State['currentPath'],
      QueryExplainFlag<Opts, State['explain']>,
      QueryDefaultsAfterOptions<Opts, State['applyDefaults']>
    >
  >;
  /**
   * 指定使用的索引。可传索引名，或字段到 `1` / `-1` 的对象。
   * @param hint 索引名，或字段到 `1` / `-1` 的对象
   */
  hint(
    hint: string | { [P in DocumentPath<DocOf<Raw>>]?: 1 | -1 },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 允许查询在磁盘上排序。
   * @param value 是否允许磁盘排序
   */
  allowDiskUse(value: boolean): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 设置游标批次大小。
   * @param val 每批返回的条数
   */
  batchSize(val: number): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /** 复制当前 Query。 */
  clone(): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 设置排序规则。
   * @param value 排序规则
   */
  collation(
    value: mongo.CollationOptions,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 给查询附加注释，便于在日志或 profiler 里识别。
   * @param val 查询注释
   */
  comment(val: string): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /** 读取或设置 Query 上的错误。无参时返回当前错误。 */
  error(): Error | null;
  /**
   * 读取或设置 Query 上的错误。无参时返回当前错误。
   * @param val 要设置的错误；传入 `null` 清除错误
   */
  error(val: Error | null): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 设置 journal 写关注。
   * @param val 是否等待 journal 落盘
   */
  j(val: boolean | null): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 设置查询最长执行时间，单位毫秒。
   * @param ms 最长执行毫秒数
   */
  maxTimeMS(ms: number): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 注册查询前置钩子。
   * @param fn 前置钩子
   */
  pre(fn: Function): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 注册查询后置钩子。
   * @param fn 后置钩子
   */
  post(fn: Function): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 设置读偏好。
   * @param mode 读偏好模式
   * @param tags 读偏好标签
   */
  read(
    mode: string | mongo.ReadPreferenceMode,
    tags?: unknown[],
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 设置读关注级别。
   * @param level 关注级别
   */
  readConcern(level: string): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 是否清理投影里的非法字段。
   * @param value 是否清理投影
   */
  sanitizeProjection(value: boolean): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 是否启用 schema 级投影。
   * @param value 是否启用 schema 级投影
   */
  schemaLevelProjections(
    value: boolean,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 把查询绑到客户端会话。传入 `null` 会解除绑定。
   * @param session 客户端会话；传入 `null` 解除绑定
   */
  session(
    session: mongo.ClientSession | null,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 把游标设为可追加。
   * @param bool 是否启用
   * @param opts 选项
   */
  tailable(
    bool?: boolean,
    opts?: {
      /** 重试次数。 */
      numberOfRetries?: number;
      /** 重试间隔，单位毫秒。 */
      tailableRetryInterval?: number;
    },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 设置写关注。
   * @param val 写关注取值
   */
  w(val: string | number | null): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 设置写关注超时，单位毫秒。
   * @param ms 写关注超时毫秒数
   */
  wtimeout(ms: number): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 返回游标。带 options 的 `cursor()` 会 `setOptions` 改写原 Query，类型无法更新；
   * 严格入口只保留无参形式。lean / 投影先走 `lean()` / `select()` / `setOptions()`。
   */
  /** 返回游标。lean / 投影请先调用 `lean()` / `select()` / `setOptions()`。 */
  cursor(): Cursor<CursorItem<State['lean'], State['selected'], Schemas>>;
  /**
   * 映射查询结果。返回类型随回调变化。
   * @param fn 把查询结果映射成新值的函数
   */
  transform<MappedType>(
    fn: (doc: State['result']) => MappedType,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MappedType,
      State['op'],
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      State['explain'],
      State['applyDefaults']
    >
  >;
  /**
   * 读取当前 mongoose 选项。带参 setter 会整份替换 `_mongooseOptions` 却返回选项对象；
   * 严格入口不暴露该 setter，改 lean / 投影用 `lean()` / `setOptions()`。
   */
  /** 读取当前 mongoose 选项。改 lean / 投影请用 `lean()` / `setOptions()`。 */
  mongooseOptions(): Omit<QueryOptions<Raw>, 'new' | 'returnOriginal'>;
  /**
   * 用 JavaScript 表达式过滤文档。官方不建议用于新查询。
   * @param argument JavaScript 表达式字符串或函数
   */
  $where(
    argument: string | ((this: DocOf<Raw>) => boolean),
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 填充关联路径。
   * @param path 要填充的路径，或填充选项
   * @param select 关联文档的投影
   * @param model 关联模型名
   * @param match 关联文档的查找条件
   */
  populate(
    path: PopulateArg<DocOf<Raw>> | readonly PopulateArg<DocOf<Raw>>[],
    select?: string | Record<string, unknown>,
    model?: string,
    match?: Record<string, unknown>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 按距离查找附近的地理点。
   * @param path 当前模型上的文档路径
   * @param point 地理坐标或 GeoJSON 点
   */
  near(
    path: DocumentPath<DocOf<Raw>>,
    point: GeoPoint,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 查找落在指定区域内的地理点。
   * @param path 当前模型上的文档路径
   * @param area 地理区域
   */
  within(
    path: DocumentPath<DocOf<Raw>>,
    area: GeoPoint | Record<string, unknown> | readonly (readonly [number, number])[],
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 查找落在矩形内的地理点。
   * @param path 当前模型上的文档路径
   * @param lower 矩形左下角坐标
   * @param upper 矩形右上角坐标
   */
  box(
    path: DocumentPath<DocOf<Raw>>,
    lower: readonly [number, number],
    upper: readonly [number, number],
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 查找落在圆内的地理点。
   * @param path 当前模型上的文档路径
   * @param area 地理区域
   */
  circle(
    path: DocumentPath<DocOf<Raw>>,
    area: Record<string, unknown>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 查找落在多边形内的地理点。
   * @param path 当前模型上的文档路径
   * @param points 多边形顶点
   */
  polygon(
    path: DocumentPath<DocOf<Raw>>,
    ...points: readonly (readonly [number, number])[]
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 按 GeoJSON 几何查找。
   * @param path 当前模型上的文档路径
   * @param object GeoJSON 几何对象
   */
  geometry(
    path: DocumentPath<DocOf<Raw>>,
    object: GeoPoint,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 查找与给定几何相交的文档。
   * @param path 当前模型上的文档路径
   * @param geometry GeoJSON 几何对象；省略时使用当前路径
   */
  intersects(
    path: DocumentPath<DocOf<Raw>>,
    geometry?: GeoPoint,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 限制地理查询的最大距离。
   * @param path 当前模型上的文档路径
   * @param distance 最大距离
   */
  maxDistance(
    path: DocumentPath<DocOf<Raw>>,
    distance: number,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 打开 explain 后，`exec` / `await` 返回执行计划。
   * `explain(false)` 会关掉该选项，重新返回原来的查询结果。
   */
  explain(): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      true,
      State['applyDefaults']
    >
  >;
  /**
   * 打开 explain 后，`exec` / `await` 返回执行计划。`explain(false)` 会关掉该选项。
   * @param verbose explain 详细程度。`false` 表示关闭 explain
   */
  explain(
    verbose: false,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      false,
      State['applyDefaults']
    >
  >;
  /**
   * 打开 explain 后，`exec` / `await` 返回执行计划。`explain(false)` 会关掉该选项。
   * @param verbose explain 详细程度。`false` 表示关闭 explain
   */
  explain(
    verbose: Exclude<mongo.ExplainVerbosityLike, false>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      State['result'],
      State['op'],
      State['lean'],
      State['selected'],
      State['hasSort'],
      State['hasLimit'],
      State['hasDefaultSort'],
      State['schemaLean'],
      State['projection'],
      State['currentPath'],
      true,
      State['applyDefaults']
    >
  >;
  /** 执行当前查询。 */
  exec(): Promise<QueryExecResult<State['op'], State['explain'], State['result']>>;
  /** 查询可直接 `await`，等价于调用 `exec()`。 */
  then: Promise<QueryExecResult<State['op'], State['explain'], State['result']>>['then'];
  /** 捕获查询执行失败。 */
  catch: Promise<
    QueryExecResult<State['op'], State['explain'], State['result']>
  >['catch'];
  /** 查询结束后执行清理。 */
  finally: Promise<
    QueryExecResult<State['op'], State['explain'], State['result']>
  >['finally'];
};

type LeanResult<Result, Selected, Op extends string> = Op extends
  'find' | 'findOne' | 'findOneAndUpdate' | 'findOneAndReplace' | 'findOneAndDelete'
  ? Result extends { value: unknown; ok: unknown }
    ? Omit<Result, 'value'> & {
        value: Result['value'] extends null ? Selected | null : Selected | null;
      }
    : null extends Result
      ? Selected | null
      : Result extends readonly unknown[]
        ? Selected[]
        : Selected
  : Result;

type HydratedResult<
  Result,
  Selected,
  Op extends string,
  Schemas extends Record<string, unknown>,
> = Op extends
  'find' | 'findOne' | 'findOneAndUpdate' | 'findOneAndReplace' | 'findOneAndDelete'
  ? Result extends { value: unknown; ok: unknown }
    ? Omit<Result, 'value'> & {
        value: Result['value'] extends null
          ? QueryHydratedDoc<Selected, Schemas> | null
          : QueryHydratedDoc<Selected, Schemas> | null;
      }
    : null extends Result
      ? QueryHydratedDoc<Selected, Schemas> | null
      : Result extends readonly unknown[]
        ? Array<QueryHydratedDoc<Selected, Schemas>>
        : QueryHydratedDoc<Selected, Schemas>
  : Result;

type SelectResult<
  Result,
  IsLean extends boolean,
  Selected,
  Schemas extends Record<string, unknown>,
> = Result extends number | mongo.DeleteResult | UpdateWriteOpResult
  ? Result
  : Result extends { value: unknown; ok: unknown }
    ? Omit<Result, 'value'> & {
        value: Result['value'] extends null
          ? | (IsLean extends unknown
                ? IsLean extends true
                  ? Selected
                  : QueryHydratedDoc<Selected, Schemas>
                : never)
            | null
          : | (IsLean extends unknown
                ? IsLean extends true
                  ? Selected
                  : QueryHydratedDoc<Selected, Schemas>
                : never)
            | null;
      }
    : Result extends readonly unknown[]
      ? IsLean extends unknown
        ? IsLean extends true
          ? Selected[]
          : Array<QueryHydratedDoc<Selected, Schemas>>
        : never
      : null extends Result
        ? | (IsLean extends unknown
              ? IsLean extends true
                ? Selected
                : QueryHydratedDoc<Selected, Schemas>
              : never)
          | null
        : IsLean extends unknown
          ? IsLean extends true
            ? Selected
            : QueryHydratedDoc<Selected, Schemas>
          : never;

export type MongooseAggregate<
  Doc,
  Result extends readonly unknown[] = Doc[],
  Schemas extends Record<string, unknown> = Record<string, AnyField>,
  OriginModel = MongooseModel<
    Doc,
    Schemas extends Record<string, AnyField> ? Schemas : Record<string, AnyField>,
    MongooseDocument<Doc, Schemas>,
    Doc,
    Schemas
  >,
> = {
  /**
   * 按查找条件过滤文档。
   * @param filter 查找条件，只接受当前模型路径
   */
  match<const F extends object>(
    filter: StrictFilter<Doc, F, Schemas>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 投影字段。可写包含/排除标记，也可写聚合表达式。
   * @param projection 投影对象。可写包含/排除标记或聚合表达式
   */
  project<const Proj extends MongooseProjectionArg<Doc>>(
    projection: Proj & CheckProjection<Doc, Proj>,
  ): MongooseAggregate<
    ApplyProjection<Doc, Proj>,
    ApplyProjection<Doc, Proj>[],
    Schemas,
    OriginModel
  >;
  /**
   * 投影字段。可写包含/排除标记，也可写聚合表达式。
   * @param projection 投影对象。可写包含/排除标记或聚合表达式
   */
  project<const Proj extends Record<string, unknown>>(
    projection: Proj & CheckAggregateProjection<Doc, Proj>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $project: Proj }]>,
    ApplyPipeline<Doc, [{ $project: Proj }]>[],
    Schemas,
    OriginModel
  >;
  /**
   * 与 Query `sort()` 一样拆开重载，否则对象排序看不到字段提示。
   */
  /**
   * 设置排序。可传字段对象、排序字符串、列表或 `Map`。
   * @param sort 排序字段对象、排序字符串、路径列表或 `Map`
   */
  sort<const Arg extends string>(
    sort: MongooseSortToken<Doc> | (Arg & CheckSort<Doc, Arg>),
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 设置排序。可传字段对象、排序字符串、列表或 `Map`。
   * @param sort 排序字段对象、排序字符串、路径列表或 `Map`
   */
  sort<const Arg extends ReadonlyMap<string, unknown>>(
    sort: Arg & CheckSort<Doc, Arg>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 设置排序。可传字段对象、排序字符串、列表或 `Map`。
   * @param sort 排序字段对象、排序字符串、路径列表或 `Map`
   */
  sort<const Arg extends readonly unknown[]>(
    sort: MongooseSortList<Doc> & CheckSort<Doc, Arg>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 设置排序。可传字段对象、排序字符串、列表或 `Map`。
   * @param sort 排序字段对象、排序字符串、路径列表或 `Map`
   */
  sort<const Arg extends object>(
    sort: MongooseSort<Doc> & CheckSort<Doc, Arg>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 限制返回条数。
   * @param n 最多返回的条数
   */
  limit(n: number): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 跳过指定条数。
   * @param n 跳过的条数
   */
  skip(n: number): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 统计文档数，结果字段名由参数决定。
   * @param field 结果里存放计数的字段名
   */
  count<const Field extends string>(
    field: Field,
  ): MongooseAggregate<
    { [K in Field]: number },
    { [K in Field]: number }[],
    Schemas,
    OriginModel
  >;
  /**
   * 展开数组字段。路径写成 `'$items'`。
   * @param path 要展开的数组路径，写成 `'$items'`，或带选项的对象
   */
  unwind<
    const Path extends
      | `$${DocumentPath<Doc>}`
      | {
          path: `$${DocumentPath<Doc>}`;
          includeArrayIndex?: string;
          preserveNullAndEmptyArrays?: boolean;
        },
  >(
    path: Path,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $unwind: Path }]>,
    ApplyPipeline<Doc, [{ $unwind: Path }]>[],
    Schemas,
    OriginModel
  >;
  /**
   * 按 `_id` 分组并计算累加器。
   * @param group 分组定义，必须包含 `_id`
   */
  group<const Group extends MongooseGroup<Doc>>(
    group: Group & CheckGroup<Doc, Group>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $group: Group }]>,
    ApplyPipeline<Doc, [{ $group: Group }]>[],
    Schemas,
    OriginModel
  >;
  /**
   * 关联另一个集合。
   * @param options `$lookup` 选项。`from` / `as` 必填
   */
  lookup<const Options extends MongooseLookup<Doc>>(
    options: Options & MongooseLookup<Doc>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $lookup: Options }]>,
    ApplyPipeline<Doc, [{ $lookup: Options }]>[],
    Schemas,
    OriginModel
  >;
  /**
   * 追加或覆盖字段。
   * @param fields 要追加或覆盖的字段
   */
  addFields<const Fields extends MongooseAddFields<Doc>>(
    fields: Fields & CheckExprFields<Doc, Fields>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $addFields: Fields }]>,
    ApplyPipeline<Doc, [{ $addFields: Fields }]>[],
    Schemas,
    OriginModel
  >;
  /**
   * 随机抽取指定条数。
   * @param size 随机抽取的条数
   */
  sample(size: number): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 把聚合结果写入集合。
   * @param target 目标集合名，或 `{ db, coll }`
   */
  out(
    target: string | { db: string; coll: string },
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 并行执行多组子 pipeline。
   * @param facets 子 pipeline 表
   */
  facet<const Facets extends MongooseFacet<Doc>>(
    facets: Facets & CheckNamedPipelines<Doc, Facets, Schemas>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $facet: Facets }]>,
    ApplyPipeline<Doc, [{ $facet: Facets }]>[],
    Schemas,
    OriginModel
  >;
  /**
   * 合并另一个集合或子 pipeline 的结果。
   * @param options 目标集合名，或带 `coll` / `pipeline` 的对象
   */
  unionWith<const Options extends MongooseUnionWith<Doc>>(
    options: Options & CheckUnionWith<Doc, Options, Schemas>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 递归关联图数据。
   * @param options `$graphLookup` 选项
   */
  graphLookup<const Options extends MongooseGraphLookup<Doc>>(
    options: Options &
      MongooseGraphLookup<Doc> & { startWith: CheckExpr<Doc, Options['startWith']> },
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $graphLookup: Options }]>,
    ApplyPipeline<Doc, [{ $graphLookup: Options }]>[],
    Schemas,
    OriginModel
  >;
  /**
   * 按表达式决定保留、裁剪或继续下降。
   * @param expression 决定保留、裁剪或下降的表达式
   * @param thenExpr 表达式为真时的处理
   * @param elseExpr 表达式为假或缺失时的处理
   */
  redact<const Expr extends MongooseExpr<Doc>>(
    expression: Expr & CheckExpr<Doc, Expr>,
    thenExpr: '$$DESCEND' | '$$PRUNE' | '$$KEEP' | MongooseExpr<Doc>,
    elseExpr: '$$DESCEND' | '$$PRUNE' | '$$KEEP' | MongooseExpr<Doc>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 用指定文档替换当前根文档。
   * @param newRoot 新的根文档
   */
  replaceRoot<const Root extends `$${DocumentPath<Doc>}` | Record<string, unknown>>(
    newRoot: Root & CheckExpr<Doc, Root>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $replaceRoot: { newRoot: Root } }]>,
    ApplyPipeline<Doc, [{ $replaceRoot: { newRoot: Root } }]>[],
    Schemas,
    OriginModel
  >;
  /**
   * 按距离做地理聚合，对应 `$geoNear`。
   * @param options `$geoNear` 选项
   */
  near<const Options extends MongooseGeoNear<Doc>>(
    options: Options & MongooseGeoNear<Doc>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $geoNear: Options }]>,
    ApplyPipeline<Doc, [{ $geoNear: Options }]>[],
    Schemas,
    OriginModel
  >;
  /**
   * 按字段值分组并按出现次数排序。
   * @param field 分组字段，写成路径或 `'$path'`
   */
  sortByCount(
    field: PathExprOrValue<Doc>,
  ): MongooseAggregate<
    { _id: unknown; count: number },
    { _id: unknown; count: number }[],
    Schemas,
    OriginModel
  >;
  /**
   * `$search`。
   * Atlas 可用；MongoDB 8.2 起自管 Community / Enterprise 也可用。
   * @param options `$search` 查询体
   */
  search(
    options: MongooseSearch<Doc>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * `$vectorSearch`。
   * Atlas 自 MongoDB 6.0.11 起可用；MongoDB 8.2 起自管部署也可用。
   * @param options `$vectorSearch` 查询体
   */
  vectorSearch(
    options: MongooseVectorSearch<Doc>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * `$rankFusion`。MongoDB 8.0 起可用。
   * @param options `$rankFusion` 选项
   */
  rankFusion<const Options extends MongooseRankFusion<Doc>>(
    options: Options & CheckFusionPipelines<Doc, Options, Schemas>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * `$scoreFusion`。MongoDB 8.3 起可用。
   * @param options `$scoreFusion` 选项
   */
  scoreFusion<const Options extends MongooseScoreFusion<Doc>>(
    options: Options & CheckFusionPipelines<Doc, Options, Schemas>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * `$rerank`。
   * Atlas 专用，MongoDB 9.0 起可用；自管部署不可用。
   * @param options `$rerank` 选项
   */
  rerank(
    options: MongooseRerank<Doc>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 补齐数值或日期序列中的缺失点。MongoDB 5.1 起可用。
   * @param options `$densify` 选项
   */
  densify(
    options: MongooseDensify<Doc>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * 填充空值。MongoDB 5.3 起可用。
   * @param options `$fill` 选项
   */
  fill<const Options extends MongooseFill<Doc>>(
    options: Options & CheckFill<Doc, Options>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $fill: Options }]>,
    ApplyPipeline<Doc, [{ $fill: Options }]>[],
    Schemas,
    OriginModel
  >;
  /**
   * 追加 pipeline 阶段。
   * @param stages 要追加的阶段
   */
  append<const Stages extends readonly unknown[]>(
    ...stages: Stages & CheckPipeline<Doc, Stages, Schemas>
  ): MongooseAggregate<
    ApplyPipeline<Doc, Stages>,
    ApplyPipeline<Doc, Stages>[],
    Schemas,
    OriginModel
  >;
  /** 执行当前聚合。 */
  exec(): Promise<Result>;
  /** 聚合可直接 `await`，等价于调用 `exec()`。 */
  then: Promise<Result>['then'];
  /** 捕获聚合执行失败。 */
  catch: Promise<Result>['catch'];
  /** 聚合结束后执行清理。 */
  finally: Promise<Result>['finally'];
  /** 按异步迭代逐条读取聚合结果。 */
  [Symbol.asyncIterator](): AsyncIterableIterator<Result[number]>;
  /**
   * 指定使用的索引。
   * @param value 索引名，或字段到 `1` / `-1` 的对象
   */
  hint(
    value: string | { [P in DocumentPath<Doc>]?: 1 | -1 },
  ): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  /**
   * 允许聚合在磁盘上排序或分组。
   * @param value 是否允许磁盘操作
   */
  allowDiskUse(value: boolean): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  /**
   * 设置排序规则。
   * @param options 排序规则
   */
  collation(
    options: mongo.CollationOptions,
  ): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  /**
   * 设置读偏好。
   * @param pref 读偏好
   */
  read(
    pref: mongo.ReadPreferenceLike,
  ): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  /**
   * 设置读关注级别。
   * @param level 读关注级别
   */
  readConcern(level: string): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  /**
   * 合并聚合选项。
   * @param value 聚合选项
   */
  option(value: AggregateOptions): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  /**
   * 把聚合绑到客户端会话。传入 `null` 会解除绑定。
   * @param session 客户端会话；传入 `null` 解除绑定
   */
  session(
    session: mongo.ClientSession | null,
  ): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  /**
   * 返回聚合游标。
   * @param options 游标选项
   */
  cursor(
    options?: AggregateCursorOptions,
  ): Cursor<Result extends readonly (infer Item)[] ? Item : Result>;
  /** mongoose 返回聚合绑定的原始 Model，与当前 pipeline 文档形状无关。 */
  model(): OriginModel;
  /**
   * mongoose 写入新 Model 后返回该 Model，而不是 Aggregate。
   * 严格入口只接受当前模型；换模型走 `raw`。
   * @param model 要绑定的当前模型
   */
  model(model: OriginModel): OriginModel;
  /** 聚合 `explain()` 立即执行，返回执行计划。 */
  explain(): Promise<QueryExplainResult>;
  /**
   * 立即执行并返回执行计划。
   * @param verbosity explain 详细程度
   */
  explain(verbosity: mongo.ExplainVerbosityLike): Promise<QueryExplainResult>;
} & Omit<
  Aggregate<Result>,
  LooseAggregateKeys | 'then' | 'catch' | 'finally' | 'exec' | 'hint'
>;

type BulkWriteInsertOptions = {
  /** 是否跳过校验。 */
  skipValidation?: boolean;
  /** 是否写入 timestamps。 */
  timestamps?: boolean;
};

type BulkWriteUpdateOptions = BulkWriteInsertOptions & {
  /** 数组更新过滤器。 */
  arrayFilters?: mongo.Document[];
  /** 排序规则。 */
  collation?: mongo.CollationOptions;
  /** 使用的索引。 */
  hint?: mongo.Hint;
  /** 更新时的排序。 */
  sort?: mongo.Sort;
  /** 找不到时是否插入。 */
  upsert?: boolean;
  /** 是否允许覆盖不可变字段。 */
  overwriteImmutable?: boolean;
  /** upsert 插入时是否补默认值。 */
  setDefaultsOnInsert?: boolean;
};

type BulkWriteReplaceOptions = BulkWriteInsertOptions & {
  /** 排序规则。 */
  collation?: mongo.CollationOptions;
  /** 使用的索引。 */
  hint?: mongo.Hint;
  /** 更新时的排序。 */
  sort?: mongo.Sort;
  /** 找不到时是否插入。 */
  upsert?: boolean;
  /** 是否允许覆盖不可变字段。 */
  overwriteImmutable?: boolean;
  /** upsert 插入时是否补默认值。 */
  setDefaultsOnInsert?: boolean;
};

type BulkWriteDeleteOptions = {
  /** 排序规则。 */
  collation?: mongo.CollationOptions;
  /** 使用的索引。 */
  hint?: mongo.Hint;
};

/** 批量写操作。filter / update / replacement 只接受当前模型路径。 */
export type MongooseBulkWriteOperation<
  Doc,
  Schemas extends Record<string, unknown> = Record<string, AnyField>,
> =
  /** 插入一条文档。 */
  | {
      insertOne: {
        /** 写入文档。 */ document: MongooseCreate<Doc, Schemas>;
      } & BulkWriteInsertOptions;
    }
  | {
      /** 更新一条文档。 */
      updateOne: {
        /** 查找条件。 */
        filter: MongooseFilter<Doc>;
        /** 更新文档。 */
        update: MongooseUpdate<Doc, MongooseCreate<Doc, Schemas>>;
      } & BulkWriteUpdateOptions;
    }
  | {
      /** 更新所有匹配文档。 */
      updateMany: {
        /** 查找条件。 */
        filter: MongooseFilter<Doc>;
        /** 更新文档。 */
        update: MongooseUpdate<Doc, MongooseCreate<Doc, Schemas>>;
      } & BulkWriteUpdateOptions;
    }
  | {
      /** 替换一条文档。 */
      replaceOne: {
        /** 查找条件。 */
        filter: MongooseFilter<Doc>;
        /** 替换用的整份文档。 */
        replacement: MongooseReplacement<Doc, MongooseCreate<Doc, Schemas>>;
      } & BulkWriteReplaceOptions;
    }
  /** 删除一条文档。 */
  | {
      deleteOne: {
        /** 查找条件。 */ filter: MongooseFilter<Doc>;
      } & BulkWriteDeleteOptions;
    }
  /** 删除所有匹配文档。 */
  | {
      deleteMany: {
        /** 查找条件。 */ filter: MongooseFilter<Doc>;
      } & BulkWriteDeleteOptions;
    };

type StrictBulkFilter<
  Doc,
  Schemas extends Record<string, unknown>,
  F,
> = MongooseFilterHint<Doc, F> &
  ReportInvalidFilter<Doc, CheckFilter<Doc, F>> &
  ReportInvalidAdditionalFilter<
    Doc,
    CheckAdditionalFilter<Schemas, F>,
    CheckFilter<Doc, F>
  >;

type CheckBulkReplacement<Doc, Schemas extends Record<string, unknown>, R> = {
  [K in keyof R]: K extends keyof MongooseReplacement<Doc, MongooseCreate<Doc, Schemas>>
    ? R[K]
    : never;
};

type CheckBulkWriteOp<
  Raw,
  Schemas extends Record<string, unknown>,
  Doc,
  Op,
> = Op extends { insertOne: infer Insert }
  ? Insert extends { document: infer D }
    ? {
        insertOne: Omit<Insert, 'document'> & {
          document: StrictWrite<Raw, Schemas, D>;
        };
      }
    : never
  : Op extends { updateOne: infer Update }
    ? Update extends { filter: infer F; update: infer U }
      ? {
          updateOne: Omit<Update, 'filter' | 'update'> & {
            filter: StrictBulkFilter<Doc, Schemas, F>;
            update: U & StrictUpdateArg<Raw, Schemas, U>;
          };
        }
      : never
    : Op extends { updateMany: infer Update }
      ? Update extends { filter: infer F; update: infer U }
        ? {
            updateMany: Omit<Update, 'filter' | 'update'> & {
              filter: StrictBulkFilter<Doc, Schemas, F>;
              update: U & StrictUpdateArg<Raw, Schemas, U>;
            };
          }
        : never
      : Op extends { replaceOne: infer Replace }
        ? Replace extends { filter: infer F; replacement: infer R }
          ? {
              replaceOne: Omit<Replace, 'filter' | 'replacement'> & {
                filter: StrictBulkFilter<Doc, Schemas, F>;
                replacement: MongooseCreate<Raw, Schemas> &
                  StrictWrite<Raw, Schemas, R> &
                  CheckBulkReplacement<Doc, Schemas, R>;
              };
            }
          : never
        : Op extends { deleteOne: infer Delete }
          ? Delete extends { filter: infer F }
            ? {
                deleteOne: Omit<Delete, 'filter'> & {
                  filter: StrictBulkFilter<Doc, Schemas, F>;
                };
              }
            : never
          : Op extends { deleteMany: infer Delete }
            ? Delete extends { filter: infer F }
              ? {
                  deleteMany: Omit<Delete, 'filter'> & {
                    filter: StrictBulkFilter<Doc, Schemas, F>;
                  };
                }
              : never
            : never;

/** `bulkWrite` 在 const 推断后仍要拦住未知 filter / update 键和非法 additional 值。 */
type StrictBulkWrite<
  Raw,
  Schemas extends Record<string, unknown>,
  Doc,
  T,
> = T extends readonly unknown[]
  ? { [I in keyof T]: CheckBulkWriteOp<Raw, Schemas, Doc, T[I]> }
  : T;

export type MongooseModel<
  Raw,
  Fields extends Record<string, AnyField>,
  Hydrated = MongooseDocument<Raw>,
  Lean = QueryDocument<Raw>,
  Schemas extends Record<string, unknown> = Fields,
  HasDefaultSort extends boolean = false,
  HasSchemaLean extends SchemaLeanMode = false,
  Time extends SchemaOptions['timestamps'] = undefined,
> = Omit<Model<Raw, {}, {}, {}, Hydrated, Fields, Lean>, LooseModelKeys> & {
  /** 创建文档实例。不传字段时按 schema 补默认值。 */
  new (): MongooseDocument<
    InitDocShape<Raw, MongooseInitResult<DocOf<Raw>, Schemas, {}>>,
    Schemas
  >;
  /**
   * 创建文档实例。不传字段时按 schema 补默认值。
   * @param doc 写入文档。必填字段必须出现
   */
  new <const T extends MongooseCreate<Raw, Schemas>>(
    doc: MongooseCreate<Raw, Schemas> & StrictWrite<Raw, Schemas, T>,
  ): MongooseDocument<
    InitDocShape<Raw, MongooseInitResult<DocOf<Raw>, Schemas, T>>,
    Schemas
  >;
  /** 内部标记，用于推断模型形状。不要读写。 */
  readonly [mongooseModelBrand]: MongooseModelBrand<Raw, Fields, Hydrated, Lean, Schemas>;
  /**
   * 原始 mongoose Model。
   * 默认查询入口按字段表做严格类型检查；动态条件或官方松类型走这里。
   */
  readonly raw: Model<Raw, {}, {}, {}, Hydrated, Fields, Lean>;

  /** 插入文档并返回 hydrated 文档。不传参数时返回 `null`。 */
  create(): Promise<null>;
  /**
   * 插入文档并返回 hydrated 文档。不传参数时返回 `null`。
   * @param doc 写入文档。必填字段必须出现
   */
  create<const T extends MongooseCreate<Raw, Schemas>>(
    doc: StrictWrite<Raw, Schemas, T>,
  ): Promise<Hydrated>;
  /**
   * 插入文档并返回 hydrated 文档。不传参数时返回 `null`。
   * @param docs 写入文档列表
   * @param options 创建选项。`aggregateErrors: true` 时逐条返回错误
   */
  create<const T extends readonly MongooseCreate<Raw, Schemas>[]>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: CreateOptions & { aggregateErrors: true },
  ): Promise<(Hydrated | Error)[]>;
  /**
   * 插入文档并返回 hydrated 文档。不传参数时返回 `null`。
   * @param docs 写入文档列表
   * @param options 创建选项。`aggregateErrors: true` 时逐条返回错误
   */
  create<const T extends readonly MongooseCreate<Raw, Schemas>[]>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: CreateOptions & { aggregateErrors: boolean },
  ): Promise<Hydrated[] | (Hydrated | Error)[]>;
  /**
   * 插入文档并返回 hydrated 文档。不传参数时返回 `null`。
   * @param docs 写入文档列表
   * @param options 创建选项。`aggregateErrors: true` 时逐条返回错误
   */
  create<
    const T extends readonly MongooseCreate<Raw, Schemas>[],
    const Opts extends CreateOptions = {},
  >(
    docs: StrictWrite<Raw, Schemas, T>,
    options?: Opts,
  ): Promise<CreateAggregateResult<Opts, Hydrated>>;
  /**
   * 插入文档并返回 hydrated 文档。不传参数时返回 `null`。
   * @param docs 写入文档列表
   */
  create<const T extends readonly MongooseCreate<Raw, Schemas>[]>(
    ...docs: StrictWrite<Raw, Schemas, T>
  ): Promise<Hydrated[]>;

  /**
   * 批量插入文档。`lean` / `rawResult` 会改变返回形状。
   * @param docs 写入文档或文档列表
   * @param options 插入选项。`lean` / `rawResult` 会改变返回形状
   */
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: true; rawResult: true },
  ): Promise<
    mongo.InsertManyResult<
      InsertManyLeanDoc<Raw, T extends readonly (infer Item)[] ? Item : T>
    >
  >;
  /**
   * 批量插入文档。`lean` / `rawResult` 会改变返回形状。
   * @param docs 写入文档或文档列表
   * @param options 插入选项。`lean` / `rawResult` 会改变返回形状
   */
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: boolean; rawResult: true },
  ): Promise<
    | mongo.InsertManyResult<
        InsertManyLeanDoc<Raw, T extends readonly (infer Item)[] ? Item : T>
      >
    | mongo.InsertManyResult<Hydrated>
  >;
  /**
   * 批量插入文档。`lean` / `rawResult` 会改变返回形状。
   * @param docs 写入文档或文档列表
   * @param options 插入选项。`lean` / `rawResult` 会改变返回形状
   */
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { rawResult: true },
  ): Promise<mongo.InsertManyResult<Hydrated>>;
  /**
   * 批量插入文档。`lean` / `rawResult` 会改变返回形状。
   * @param docs 写入文档或文档列表
   * @param options 插入选项。`lean` / `rawResult` 会改变返回形状
   */
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: true; rawResult: boolean },
  ): Promise<
    | InsertManyLeanResult<Raw, T>
    | mongo.InsertManyResult<
        InsertManyLeanDoc<Raw, T extends readonly (infer Item)[] ? Item : T>
      >
  >;
  /**
   * 批量插入文档。`lean` / `rawResult` 会改变返回形状。
   * @param docs 写入文档或文档列表
   * @param options 插入选项。`lean` / `rawResult` 会改变返回形状
   */
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: true },
  ): Promise<InsertManyLeanResult<Raw, T>>;
  /**
   * 批量插入文档。`lean` / `rawResult` 会改变返回形状。
   * @param docs 写入文档或文档列表
   * @param options 插入选项。`lean` / `rawResult` 会改变返回形状
   */
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: boolean; rawResult: boolean },
  ): Promise<
    | Hydrated[]
    | InsertManyLeanResult<Raw, T>
    | mongo.InsertManyResult<Hydrated>
    | mongo.InsertManyResult<
        InsertManyLeanDoc<Raw, T extends readonly (infer Item)[] ? Item : T>
      >
  >;
  /**
   * 批量插入文档。`lean` / `rawResult` 会改变返回形状。
   * @param docs 写入文档或文档列表
   * @param options 插入选项。`lean` / `rawResult` 会改变返回形状
   */
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: boolean },
  ): Promise<Hydrated[] | InsertManyLeanResult<Raw, T>>;
  /**
   * 批量插入文档。`lean` / `rawResult` 会改变返回形状。
   * @param docs 写入文档或文档列表
   * @param options 插入选项。`lean` / `rawResult` 会改变返回形状
   */
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { rawResult: boolean },
  ): Promise<Hydrated[] | mongo.InsertManyResult<Hydrated>>;
  /**
   * 批量插入文档。`lean` / `rawResult` 会改变返回形状。
   * @param docs 写入文档或文档列表
   * @param options 插入选项。`lean` / `rawResult` 会改变返回形状
   */
  insertMany<
    const T extends MongooseInsertManyArg<Raw, Schemas>,
    const Opts extends InsertManyOptions = {},
  >(
    docs: StrictWrite<Raw, Schemas, T>,
    options?: Opts,
  ): Promise<InsertManyOptionResult<Raw, Hydrated, T, Opts>>;

  /**
   * 插入一条文档并返回 hydrated 文档。
   * @param doc hydrated 文档或写入对象
   * @param options 保存选项
   */
  insertOne(doc: Hydrated, options?: SaveOptions): Promise<Hydrated>;
  /**
   * 插入一条文档并返回 hydrated 文档。
   * @param doc hydrated 文档或写入对象
   * @param options 保存选项
   */
  insertOne<Doc extends { save: (...args: never[]) => unknown }>(
    doc: Doc,
    options?: SaveOptions,
  ): Promise<Hydrated>;
  /**
   * 插入一条文档并返回 hydrated 文档。
   * @param doc hydrated 文档或写入对象
   * @param options 保存选项
   */
  insertOne<const T extends MongooseCreate<Raw, Schemas>>(
    doc: StrictWrite<Raw, Schemas, T>,
    options?: SaveOptions,
  ): Promise<Hydrated>;

  /**
   * 把普通对象恢复成文档实例。可带投影和 hydrate 选项。
   * @param obj 要恢复成文档的普通对象
   * @param projection 投影；传入 `null` 表示不投影
   * @param options hydrate 选项。`defaults: false` 时不补默认值
   */
  hydrate<
    const T extends MongoosePartialWrite<Raw, Schemas>,
    const Opts extends MongooseHydrateOptions = {},
  >(
    obj: StrictWrite<Raw, Schemas, T>,
    projection?: null,
    options?: Opts,
  ): MongooseDocument<HydrateResultDoc<Raw, Schemas, T, Opts>, Schemas>;
  /**
   * 把普通对象恢复成文档实例。可带投影和 hydrate 选项。
   * @param obj 要恢复成文档的普通对象
   * @param projection 投影；传入 `null` 表示不投影
   * @param options hydrate 选项。`defaults: false` 时不补默认值
   */
  hydrate<
    const T extends MongoosePartialWrite<Raw, Schemas>,
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends MongooseHydrateOptions = {},
  >(
    obj: StrictWrite<Raw, Schemas, T>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options?: Opts,
  ): MongooseDocument<
    ApplyProjection<HydrateResultDoc<Raw, Schemas, T, Opts>, Proj>,
    Schemas
  >;
  /**
   * 把普通对象恢复成文档实例。可带投影和 hydrate 选项。
   * @param obj 要恢复成文档的普通对象
   * @param projection 投影；传入 `null` 表示不投影
   * @param options hydrate 选项。`defaults: false` 时不补默认值
   */
  hydrate<
    const T extends Record<string, unknown>,
    const Opts extends MongooseHydrateOptions & { strict: false },
  >(
    obj: T &
      StrictWrite<
        Raw,
        Schemas,
        Pick<T, Extract<keyof T, keyof MongoosePartialWrite<Raw, Schemas>>>
      >,
    projection: null | undefined,
    options: Opts,
  ): MongooseDocument<
    HydrateResultDoc<
      Raw,
      Schemas,
      Pick<T, Extract<keyof T, keyof MongoosePartialWrite<Raw, Schemas>>>,
      Opts
    >,
    Schemas
  > &
    Omit<T, keyof MongoosePartialWrite<Raw, Schemas>>;
  /**
   * 把普通对象恢复成文档实例。可带投影和 hydrate 选项。
   * @param obj 要恢复成文档的普通对象
   * @param projection 投影；传入 `null` 表示不投影
   * @param options hydrate 选项。`defaults: false` 时不补默认值
   */
  hydrate<
    const T extends Record<string, unknown>,
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends MongooseHydrateOptions & { strict: false },
  >(
    obj: T &
      StrictWrite<
        Raw,
        Schemas,
        Pick<T, Extract<keyof T, keyof MongoosePartialWrite<Raw, Schemas>>>
      >,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options: Opts,
  ): ProjectionIsInclusion<Proj> extends true
    ? MongooseDocument<
        ApplyProjection<
          HydrateResultDoc<
            Raw,
            Schemas,
            Pick<T, Extract<keyof T, keyof MongoosePartialWrite<Raw, Schemas>>>,
            Opts
          >,
          Proj
        >,
        Schemas
      >
    : MongooseDocument<
        ApplyProjection<
          HydrateResultDoc<
            Raw,
            Schemas,
            Pick<T, Extract<keyof T, keyof MongoosePartialWrite<Raw, Schemas>>>,
            Opts
          >,
          Proj
        >,
        Schemas
      > &
        Omit<T, keyof MongoosePartialWrite<Raw, Schemas>>;

  /**
   * 按 schema 校验写入对象，不落库。
   * @param obj 待校验的写入对象，字段可以缺
   */
  validate<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
  ): Promise<MongooseCastObjectResult<DocOf<Raw>, T>>;
  /**
   * 按 schema 校验写入对象，不落库。
   * @param obj 待校验的写入对象，字段可以缺
   * @param pathsOrOptions 要校验的路径，或校验选项
   */
  validate<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
    pathsOrOptions:
      | DocumentPath<DocOf<Raw>>
      | readonly DocumentPath<DocOf<Raw>>[]
      | { pathsToSkip?: DocumentPath<DocOf<Raw>> | readonly DocumentPath<DocOf<Raw>>[] },
  ): Promise<MongooseCastObjectResult<DocOf<Raw>, T>>;

  /**
   * 把写入对象 cast 成读出类型，不补默认值。
   * @param obj 待 cast 的写入对象，字段可以缺
   */
  castObject<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
  ): MongooseCastObjectResult<DocOf<Raw>, T>;
  /**
   * 把写入对象 cast 成读出类型，不补默认值。
   * @param obj 待 cast 的写入对象，字段可以缺
   * @param options `ignoreCastErrors: true` 时跳过 cast 失败的路径
   */
  castObject<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
    options: { ignoreCastErrors: true },
  ): MongooseCastObjectIgnoreErrorsResult<DocOf<Raw>, T>;
  /**
   * 把写入对象 cast 成读出类型，不补默认值。
   * @param obj 待 cast 的写入对象，字段可以缺
   * @param options `ignoreCastErrors: true` 时跳过 cast 失败的路径
   */
  castObject<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
    options: { ignoreCastErrors?: false },
  ): MongooseCastObjectResult<DocOf<Raw>, T>;
  /**
   * 把写入对象 cast 成读出类型，不补默认值。
   * @param obj 待 cast 的写入对象，字段可以缺
   * @param options `ignoreCastErrors: true` 时跳过 cast 失败的路径
   */
  castObject<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
    options: { ignoreCastErrors?: boolean },
  ):
    | MongooseCastObjectResult<DocOf<Raw>, T>
    | MongooseCastObjectIgnoreErrorsResult<DocOf<Raw>, T>;

  /**
   * 按 schema 补默认值，不做 cast。
   * @param obj 待补默认值的对象
   */
  applyDefaults<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
  ): MongooseApplyDefaultsResult<DocOf<Raw>, Schemas, T>;
  /**
   * 按 schema 计算虚拟字段。
   * @param obj 待计算虚拟字段的对象
   * @param virtualsToApply 要计算的虚拟字段；省略时计算全部
   */
  applyVirtuals<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
    virtualsToApply?: readonly DocumentPath<DocOf<Raw>>[],
  ): MongoosePartialWrite<Raw, Schemas>;
  /**
   * 按 timestamps 配置写入时间字段。
   * @param obj 待写入时间字段的对象
   * @param options `isUpdate` 为 true 时只写 updatedAt；`currentTime` 可指定当前时间
   */
  applyTimestamps<
    const T extends MongoosePartialWrite<Raw, Schemas>,
    const Opts extends { isUpdate?: boolean; currentTime?: () => Date } = {},
  >(
    obj: StrictWrite<Raw, Schemas, T>,
    options?: Opts,
  ): MongooseApplyTimestampsResult<T, Time, Opts, Schemas>;

  /**
   * 填充已查出的文档或文档列表。
   * @param docs 已查出的文档或文档列表
   * @param options 填充路径或填充选项
   */
  populate<Docs>(
    docs: Docs & CheckPopulateDocs<Docs, Lean>,
    options: PopulateArg<DocOf<Raw>> | readonly PopulateArg<DocOf<Raw>>[],
  ): Promise<Docs>;

  /**
   * 打开 change stream。pipeline 按 change 事件字段检查。
   * @param pipeline change stream 阶段列表
   * @param options change stream 选项。`hydrate: true` 时返回文档实例
   */
  watch<const Pipeline extends readonly unknown[]>(
    pipeline?: Pipeline & CheckPipeline<MongooseChangeStreamEvent<DocOf<Raw>>, Pipeline>,
    options?: mongo.ChangeStreamOptions & { hydrate?: boolean },
  ): mongo.ChangeStream;

  /** 按条件查找多条文档。 */
  find(): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ModelFindResult<HasSchemaLean, Hydrated, Lean>,
      'find',
      SchemaLeanFlag<HasSchemaLean>,
      LeanAwareDoc<SchemaLeanFlag<HasSchemaLean>, Raw, Lean, true, Schemas>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean
    >
  >;
  /**
   * 按条件查找多条文档。
   * @param filter 查找条件，只接受当前模型路径
   */
  find<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ModelFindResult<HasSchemaLean, Hydrated, Lean>,
      'find',
      SchemaLeanFlag<HasSchemaLean>,
      LeanAwareDoc<SchemaLeanFlag<HasSchemaLean>, Raw, Lean, true, Schemas>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean
    >
  >;
  /**
   * 按条件查找多条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  find<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: null | undefined,
    options: Opts &
      QueryOpts<Raw> & { lean: LeanTruthy } & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ResolvedFindProjection<Lean, null, Opts>[],
      'find',
      true,
      ResolvedFindProjection<Lean, null, Opts>,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按条件查找多条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  find<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: null | undefined,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryFindResult<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        LeanAwareSelected<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          ResolvedFindProjection<
            LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
            null,
            Opts
          >,
          ResolvedFindProjection<Lean, null, Opts>
        >,
        Schemas
      >,
      'find',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedFindProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          null,
          Opts
        >,
        ResolvedFindProjection<Lean, null, Opts>
      >,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按条件查找多条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  find<
    const F extends object,
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options: Opts &
      QueryOpts<Raw> & { lean: LeanTruthy } & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ResolvedFindProjection<Lean, Proj, Opts>[],
      'find',
      true,
      ResolvedFindProjection<Lean, Proj, Opts>,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<FindProjectionSpec<Proj>, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按条件查找多条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  find<
    const F extends object,
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryFindResult<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        LeanAwareSelected<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          ResolvedFindProjection<
            LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
            Proj,
            Opts
          >,
          ResolvedFindProjection<Lean, Proj, Opts>
        >,
        Schemas
      >,
      'find',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedFindProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Proj,
          Opts
        >,
        ResolvedFindProjection<Lean, Proj, Opts>
      >,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<FindProjectionSpec<Proj>, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;

  /** 按条件查找一条文档。 */
  findOne(): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ModelFindOneResult<HasSchemaLean, Hydrated, Lean>,
      'findOne',
      SchemaLeanFlag<HasSchemaLean>,
      LeanAwareDoc<SchemaLeanFlag<HasSchemaLean>, Raw, Lean, true, Schemas>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   */
  findOne<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ModelFindOneResult<HasSchemaLean, Hydrated, Lean>,
      'findOne',
      SchemaLeanFlag<HasSchemaLean>,
      LeanAwareDoc<SchemaLeanFlag<HasSchemaLean>, Raw, Lean, true, Schemas>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOne<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: null | undefined,
    options: Opts &
      QueryOpts<Raw> & { lean: LeanTruthy } & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ResolvedFindProjection<Lean, null, Opts> | null,
      'findOne',
      true,
      ResolvedFindProjection<Lean, null, Opts>,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOne<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: null | undefined,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        LeanAwareSelected<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          ResolvedFindProjection<
            LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
            null,
            Opts
          >,
          ResolvedFindProjection<Lean, null, Opts>
        >,
        Schemas
      >,
      'findOne',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedFindProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          null,
          Opts
        >,
        ResolvedFindProjection<Lean, null, Opts>
      >,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOne<
    const F extends object,
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options: Opts &
      QueryOpts<Raw> & { lean: LeanTruthy } & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ResolvedFindProjection<Lean, Proj, Opts> | null,
      'findOne',
      true,
      ResolvedFindProjection<Lean, Proj, Opts>,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<FindProjectionSpec<Proj>, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按条件查找一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOne<
    const F extends object,
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        LeanAwareSelected<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          ResolvedFindProjection<
            LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
            Proj,
            Opts
          >,
          ResolvedFindProjection<Lean, Proj, Opts>
        >,
        Schemas
      >,
      'findOne',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedFindProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Proj,
          Opts
        >,
        ResolvedFindProjection<Lean, Proj, Opts>
      >,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<FindProjectionSpec<Proj>, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;

  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   */
  findById(
    id: IdValue<DocOf<Raw>>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ModelFindOneResult<HasSchemaLean, Hydrated, Lean>,
      'findOne',
      SchemaLeanFlag<HasSchemaLean>,
      LeanAwareDoc<SchemaLeanFlag<HasSchemaLean>, Raw, Lean, true, Schemas>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findById<const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    projection: null | undefined,
    options: Opts &
      QueryOpts<Raw> & { lean: LeanTruthy } & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ResolvedFindProjection<Lean, null, Opts> | null,
      'findOne',
      true,
      ResolvedFindProjection<Lean, null, Opts>,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findById<const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    projection: null | undefined,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        LeanAwareSelected<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          ResolvedFindProjection<
            LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
            null,
            Opts
          >,
          ResolvedFindProjection<Lean, null, Opts>
        >,
        Schemas
      >,
      'findOne',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedFindProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          null,
          Opts
        >,
        ResolvedFindProjection<Lean, null, Opts>
      >,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findById<
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    id: IdValue<DocOf<Raw>>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options: Opts &
      QueryOpts<Raw> & { lean: LeanTruthy } & CheckQueryOpts<DocOf<Raw>, Opts>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ResolvedFindProjection<Lean, Proj, Opts> | null,
      'findOne',
      true,
      ResolvedFindProjection<Lean, Proj, Opts>,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<FindProjectionSpec<Proj>, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按 `_id` 查找一条文档。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param projection 投影，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findById<
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    id: IdValue<DocOf<Raw>>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        LeanAwareSelected<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          ResolvedFindProjection<
            LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
            Proj,
            Opts
          >,
          ResolvedFindProjection<Lean, Proj, Opts>
        >,
        Schemas
      >,
      'findOne',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedFindProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Proj,
          Opts
        >,
        ResolvedFindProjection<Lean, Proj, Opts>
      >,
      QueryHasSort<HasDefaultSort, Opts>,
      QueryHasLimit<Opts>,
      QueryHasDefaultSort<HasDefaultSort, Opts>,
      HasSchemaLean,
      QueryProjectionFromOpts<FindProjectionSpec<Proj>, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;

  /**
   * 查找并返回 `[文档列表, 总数]`。需要 `limit`，以及排序或模型 `defaultSort`。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影；传入 `null` 表示不投影
   * @param options 查询选项。必须带 `limit`，以及排序或模型 `defaultSort`
   */
  findAndCount<
    const F extends object,
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options: Opts &
      QueryOpts<Raw> & { limit: number; lean: LeanTruthy } & FindAndCountSortOption<
        DocOf<Raw>,
        HasDefaultSort,
        Opts
      > &
      CheckQueryOpts<DocOf<Raw>, Opts>,
  ): Promise<
    [
      ExplainAwareResult<
        QueryExplainFlag<Opts, false>,
        ResolvedFindProjection<Lean, Proj, Opts>[]
      >,
      number,
    ]
  >;
  /**
   * 查找并返回 `[文档列表, 总数]`。需要 `limit`，以及排序或模型 `defaultSort`。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影；传入 `null` 表示不投影
   * @param options 查询选项。必须带 `limit`，以及排序或模型 `defaultSort`
   */
  findAndCount<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: null | undefined,
    options: Opts &
      QueryOpts<Raw> & { limit: number; lean: LeanTruthy } & FindAndCountSortOption<
        DocOf<Raw>,
        HasDefaultSort,
        Opts
      > &
      CheckQueryOpts<DocOf<Raw>, Opts>,
  ): Promise<
    [
      ExplainAwareResult<
        QueryExplainFlag<Opts, false>,
        ResolvedFindProjection<Lean, null, Opts>[]
      >,
      number,
    ]
  >;
  /**
   * 查找并返回 `[文档列表, 总数]`。需要 `limit`，以及排序或模型 `defaultSort`。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影；传入 `null` 表示不投影
   * @param options 查询选项。必须带 `limit`，以及排序或模型 `defaultSort`
   */
  findAndCount<
    const F extends object,
    const Proj extends MongooseProjectionArg<DocOf<Raw>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: Proj & CheckProjection<DocOf<Raw>, Proj>,
    options: Opts &
      QueryOpts<Raw> & { limit: number } & FindAndCountSortOption<
        DocOf<Raw>,
        HasDefaultSort,
        Opts
      > &
      CheckQueryOpts<DocOf<Raw>, Opts>,
  ): Promise<
    [
      ExplainAwareResult<
        QueryExplainFlag<Opts, false>,
        QueryFindResult<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedFindProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Proj,
              Opts
            >,
            ResolvedFindProjection<Lean, Proj, Opts>
          >,
          Schemas
        >
      >,
      number,
    ]
  >;
  /**
   * 查找并返回 `[文档列表, 总数]`。需要 `limit`，以及排序或模型 `defaultSort`。
   * @param filter 查找条件，只接受当前模型路径
   * @param projection 投影；传入 `null` 表示不投影
   * @param options 查询选项。必须带 `limit`，以及排序或模型 `defaultSort`
   */
  findAndCount<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    projection: null | undefined,
    options: Opts &
      QueryOpts<Raw> & { limit: number } & FindAndCountSortOption<
        DocOf<Raw>,
        HasDefaultSort,
        Opts
      > &
      CheckQueryOpts<DocOf<Raw>, Opts>,
  ): Promise<
    [
      ExplainAwareResult<
        QueryExplainFlag<Opts, false>,
        QueryFindResult<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedFindProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              null,
              Opts
            >,
            ResolvedFindProjection<Lean, null, Opts>
          >,
          Schemas
        >
      >,
      number,
    ]
  >;

  /**
   * 查找并更新一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param update 更新文档，至少包含一个更新算子
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & StrictUpdateArg<Raw, Schemas, U>,
    options: WithPipelineUpdateOption<
      U,
      Opts &
        QueryOpts<Raw> &
        CheckQueryOpts<DocOf<Raw>, Opts> & {
          includeResultMetadata: boolean;
        }
    >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedUpdateProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedUpdateProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedUpdateProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedUpdateProjection<Lean, Opts>
          >,
          Schemas
        >
      >,
      'findOneAndUpdate',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedUpdateProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedUpdateProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      ModelUpdateProjectionSpec<Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 查找并更新一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param update 更新文档，至少包含一个更新算子
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & StrictUpdateArg<Raw, Schemas, U>,
    options: WithPipelineUpdateOption<
      U,
      Opts &
        QueryOpts<Raw> &
        CheckQueryOpts<DocOf<Raw>, Opts> & { upsert: true } & ReturnsNewDoc
    >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedUpdateProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedUpdateProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedUpdateProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedUpdateProjection<Lean, Opts>
          >,
          Schemas,
          false
        >
      >,
      'findOneAndUpdate',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedUpdateProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedUpdateProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      ModelUpdateProjectionSpec<Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 查找并更新一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param update 更新文档，至少包含一个更新算子
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & StrictUpdateArg<Raw, Schemas, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedUpdateProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedUpdateProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedUpdateProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedUpdateProjection<Lean, Opts>
          >,
          Schemas
        >
      >,
      'findOneAndUpdate',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedUpdateProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedUpdateProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      ModelUpdateProjectionSpec<Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 查找并用整份文档替换。
   * @param filter 查找条件，只接受当前模型路径
   * @param replacement 替换用的整份写入文档
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, Schemas>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: MongooseCreate<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
    options: Opts &
      QueryOpts<Raw> &
      CheckQueryOpts<DocOf<Raw>, Opts> & { includeResultMetadata: boolean },
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedModelModifyProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedModelModifyProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedModelModifyProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedModelModifyProjection<Lean, Opts>
          >,
          Schemas
        >
      >,
      'findOneAndReplace',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedModelModifyProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedModelModifyProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 查找并用整份文档替换。
   * @param filter 查找条件，只接受当前模型路径
   * @param replacement 替换用的整份写入文档
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, Schemas>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: MongooseCreate<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
    options: Opts &
      QueryOpts<Raw> &
      CheckQueryOpts<DocOf<Raw>, Opts> & { upsert: true } & ReturnsNewDoc,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedModelModifyProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedModelModifyProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedModelModifyProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedModelModifyProjection<Lean, Opts>
          >,
          Schemas,
          false
        >
      >,
      'findOneAndReplace',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedModelModifyProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedModelModifyProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 查找并用整份文档替换。
   * @param filter 查找条件，只接受当前模型路径
   * @param replacement 替换用的整份写入文档
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, Schemas>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: MongooseCreate<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedModelModifyProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedModelModifyProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedModelModifyProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedModelModifyProjection<Lean, Opts>
          >,
          Schemas
        >
      >,
      'findOneAndReplace',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedModelModifyProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedModelModifyProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 查找并删除一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOneAndDelete<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    options: Opts &
      QueryOpts<Raw> &
      CheckQueryOpts<DocOf<Raw>, Opts> & { includeResultMetadata: boolean },
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedModelModifyProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedModelModifyProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedModelModifyProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedModelModifyProjection<Lean, Opts>
          >,
          Schemas
        >
      >,
      'findOneAndDelete',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedModelModifyProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedModelModifyProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 查找并删除一条文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findOneAndDelete<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedModelModifyProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedModelModifyProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedModelModifyProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedModelModifyProjection<Lean, Opts>
          >,
          Schemas
        >
      >,
      'findOneAndDelete',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedModelModifyProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedModelModifyProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;

  /**
   * 按 `_id` 查找并更新。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param update 更新文档，至少包含一个更新算子
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U & StrictUpdateArg<Raw, Schemas, U>,
    options: WithPipelineUpdateOption<
      U,
      Opts &
        QueryOpts<Raw> &
        CheckQueryOpts<DocOf<Raw>, Opts> & {
          includeResultMetadata: boolean;
        }
    >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedUpdateProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedUpdateProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedUpdateProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedUpdateProjection<Lean, Opts>
          >,
          Schemas
        >
      >,
      'findOneAndUpdate',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedUpdateProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedUpdateProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      ModelUpdateProjectionSpec<Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按 `_id` 查找并更新。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param update 更新文档，至少包含一个更新算子
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U & StrictUpdateArg<Raw, Schemas, U>,
    options: WithPipelineUpdateOption<
      U,
      Opts &
        QueryOpts<Raw> &
        CheckQueryOpts<DocOf<Raw>, Opts> & { upsert: true } & ReturnsNewDoc
    >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedUpdateProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedUpdateProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedUpdateProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedUpdateProjection<Lean, Opts>
          >,
          Schemas,
          false
        >
      >,
      'findOneAndUpdate',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedUpdateProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedUpdateProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      ModelUpdateProjectionSpec<Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按 `_id` 查找并更新。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param update 更新文档，至少包含一个更新算子
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U & StrictUpdateArg<Raw, Schemas, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedUpdateProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedUpdateProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedUpdateProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedUpdateProjection<Lean, Opts>
          >,
          Schemas
        >
      >,
      'findOneAndUpdate',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedUpdateProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedUpdateProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      ModelUpdateProjectionSpec<Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按 `_id` 查找并删除。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findByIdAndDelete<const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    options: Opts &
      QueryOpts<Raw> &
      CheckQueryOpts<DocOf<Raw>, Opts> & { includeResultMetadata: boolean },
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedModelModifyProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedModelModifyProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        ModifyDocResult<
          Opts,
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedModelModifyProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedModelModifyProjection<Lean, Opts>
          >,
          Schemas
        >
      >,
      'findOneAndDelete',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedModelModifyProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedModelModifyProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 按 `_id` 查找并删除。
   * @param id 文档 `_id`。`ObjectId` 也可写成 hex 字符串
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  findByIdAndDelete<const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      MetadataAwareQueryResult<
        Opts,
        ModifyResult<
          ModifyResultValue<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            LeanAwareSelected<
              QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
              ResolvedModelModifyProjection<
                LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
                Opts
              >,
              ResolvedModelModifyProjection<Lean, Opts>
            >,
            Schemas
          >
        >,
        QueryDocResult<
          QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
          LeanAwareSelected<
            QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
            ResolvedModelModifyProjection<
              LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
              Opts
            >,
            ResolvedModelModifyProjection<Lean, Opts>
          >,
          Schemas
        >
      >,
      'findOneAndDelete',
      QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
      LeanAwareSelected<
        QueryLeanFlag<Opts, SchemaLeanFlag<HasSchemaLean>>,
        ResolvedModelModifyProjection<
          LeanAwareDoc<false, Raw, Lean, QueryDefaultsFlag<Opts, true>, Schemas>,
          Opts
        >,
        ResolvedModelModifyProjection<Lean, Opts>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      QueryProjectionFromOpts<{}, Opts>,
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;

  /**
   * 更新一条匹配文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param update 更新文档，至少包含一个更新算子
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  updateOne<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & StrictUpdateArg<Raw, Schemas, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'updateOne',
      false,
      DocOf<Raw>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 更新一条匹配文档。
   * @param update 更新文档，至少包含一个更新算子
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  updateOne<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U & StrictUpdateArg<Raw, Schemas, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'updateOne',
      false,
      DocOf<Raw>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 更新所有匹配文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param update 更新文档，至少包含一个更新算子
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  updateMany<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & StrictUpdateArg<Raw, Schemas, U>,
    ...options: UpdateOptionArgs<
      U,
      Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>
    >
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'updateMany',
      false,
      DocOf<Raw>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 用整份文档替换一条匹配记录。
   * @param filter 查找条件，只接受当前模型路径
   * @param replacement 替换用的整份写入文档
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  replaceOne<
    const F extends object,
    const R extends ReplacementOf<Raw, Schemas>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: MongooseCreate<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'replaceOne',
      false,
      DocOf<Raw>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;

  /**
   * 用整份文档替换一条匹配记录。
   * @param replacement 替换用的整份写入文档
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  replaceOne<
    const R extends ReplacementOf<Raw, Schemas>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    replacement: MongooseCreate<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'replaceOne',
      false,
      DocOf<Raw>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 删除一条匹配文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  deleteOne<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter?: StrictFilter<DocOf<Raw>, F, Schemas>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      mongo.DeleteResult,
      'deleteOne',
      false,
      DocOf<Raw>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 删除所有匹配文档。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  deleteMany<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter?: StrictFilter<DocOf<Raw>, F, Schemas>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      mongo.DeleteResult,
      'deleteMany',
      false,
      DocOf<Raw>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;

  /**
   * 统计匹配条件的文档数。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  countDocuments<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter?: StrictFilter<DocOf<Raw>, F, Schemas>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      number,
      'countDocuments',
      false,
      DocOf<Raw>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 用集合元数据估算文档数，不接受查找条件。
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  estimatedDocumentCount<const Opts extends QueryOpts<Raw> = {}>(
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      number,
      'estimatedDocumentCount',
      false,
      DocOf<Raw>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;
  /**
   * 判断是否存在匹配文档。命中时返回 `{ _id }`。
   * @param filter 查找条件，只接受当前模型路径
   */
  exists<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      { _id: StoredId<DocOf<Raw>> } | null,
      'exists',
      true,
      { _id: StoredId<DocOf<Raw>> },
      false,
      false,
      HasDefaultSort,
      HasSchemaLean
    >
  >;
  /**
   * 判断是否存在匹配文档。命中时返回 `{ _id }`。
   * @param filter 查找条件，只接受当前模型路径
   * @param options 查询选项
   */
  exists<const F extends object, const Opts extends QueryOpts<Raw> = {}>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    options: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      QueryDocResult<
        QueryLeanAfterPassedOptions<Opts, true, HasSchemaLean>,
        LeanAwareSelected<
          QueryLeanAfterPassedOptions<Opts, true, HasSchemaLean>,
          QuerySelectedFromOpts<DocOf<Raw>, Opts, { _id: 1 }>,
          QuerySelectedFromOpts<Lean, Opts, { _id: 1 }>
        >,
        Schemas
      >,
      'exists',
      QueryLeanAfterPassedOptions<Opts, true, HasSchemaLean>,
      LeanAwareSelected<
        QueryLeanAfterPassedOptions<Opts, true, HasSchemaLean>,
        QuerySelectedFromOpts<DocOf<Raw>, Opts, { _id: 1 }>,
        QuerySelectedFromOpts<Lean, Opts, { _id: 1 }>
      >,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;

  /**
   * 返回指定路径的去重值。
   * @param field 当前模型上的文档路径
   * @param filter 查找条件，只接受当前模型路径
   * @param options 选项。投影、排序和 lean 会参与返回类型
   */
  distinct<
    Path extends DocumentPath<DocOf<Raw>>,
    const F extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    field: Path,
    filter?: StrictFilter<DocOf<Raw>, F, Schemas>,
    options?: (Opts & QueryOpts<Raw> & CheckQueryOpts<DocOf<Raw>, Opts>) | null,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      DistinctResult<DocOf<Raw>, Path>,
      'distinct',
      false,
      DocOf<Raw>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      never,
      QueryExplainFlag<Opts, false>,
      QueryDefaultsFlag<Opts, true>
    >
  >;

  /**
   * 开始链式查找。可传路径，或直接写入查找条件。
   * @param path 当前模型上的文档路径
   * @param value 该路径的对象条件：算子对象，或子文档 / 数组元素上的嵌套过滤
   */
  where<
    const Path extends DocumentPath<DocOf<Raw>>,
    const V extends MongooseObjectCondition<DocOf<Raw>, Path>,
  >(
    path: Path,
    value: ShowCondition<MongooseObjectCondition<DocOf<Raw>, Path>> &
      ReportInvalidCondition<
        MongooseCondition<DocOf<Raw>, Path>,
        CheckCondition<DocOf<Raw>, Path, V>,
        CheckAdditionalFilterPath<Schemas, Path, V>
      >,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ModelFindResult<HasSchemaLean, Hydrated, Lean>,
      'find',
      SchemaLeanFlag<HasSchemaLean>,
      LeanAwareDoc<SchemaLeanFlag<HasSchemaLean>, Raw, Lean, true, Schemas>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      Path
    >
  >;
  /**
   * 开始链式查找。可传路径，或直接写入查找条件。
   * @param path 当前模型上的文档路径
   * @param value 该路径的条件或等值；省略时只选定路径
   */
  where<
    const Path extends DocumentPath<DocOf<Raw>>,
    const V extends MongooseCondition<DocOf<Raw>, Path>,
  >(
    path: Path,
    value?: V &
      CheckCondition<DocOf<Raw>, Path, V> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ModelFindResult<HasSchemaLean, Hydrated, Lean>,
      'find',
      SchemaLeanFlag<HasSchemaLean>,
      LeanAwareDoc<SchemaLeanFlag<HasSchemaLean>, Raw, Lean, true, Schemas>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean,
      {},
      Path
    >
  >;
  /**
   * 开始链式查找。可传路径，或直接写入查找条件。
   * @param filter 查找条件，只接受当前模型路径
   */
  where<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ModelFindResult<HasSchemaLean, Hydrated, Lean>,
      'find',
      SchemaLeanFlag<HasSchemaLean>,
      LeanAwareDoc<SchemaLeanFlag<HasSchemaLean>, Raw, Lean, true, Schemas>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean
    >
  >;

  /**
   * 用 JavaScript 表达式过滤文档。官方不建议用于新查询。
   * @param argument JavaScript 表达式字符串或函数
   */
  $where(
    argument: string | ((this: DocOf<Raw>) => boolean),
  ): MongooseQuery<
    Raw,
    Hydrated,
    Lean,
    Schemas,
    QueryState<
      ModelFindResult<HasSchemaLean, Hydrated, Lean>,
      'find',
      SchemaLeanFlag<HasSchemaLean>,
      LeanAwareDoc<SchemaLeanFlag<HasSchemaLean>, Raw, Lean, true, Schemas>,
      false,
      false,
      HasDefaultSort,
      HasSchemaLean
    >
  >;

  /**
   * 批量执行插入、更新、替换和删除。
   * @param writes 批量写操作列表
   * @param options 批量写选项
   */
  bulkWrite<const T extends readonly MongooseBulkWriteOperation<DocOf<Raw>, Schemas>[]>(
    writes: StrictBulkWrite<Raw, Schemas, DocOf<Raw>, T>,
    options?: mongo.BulkWriteOptions & MongooseBulkWriteOptions,
  ): Promise<mongo.BulkWriteResult>;

  /** 开始聚合。传入 pipeline 时按阶段收窄结果类型。 */
  aggregate(): MongooseAggregate<
    Lean,
    Lean[],
    Schemas,
    MongooseModel<
      Raw,
      Fields,
      Hydrated,
      Lean,
      Schemas,
      HasDefaultSort,
      HasSchemaLean,
      Time
    >
  >;
  /**
   * 开始聚合。传入 pipeline 时按阶段收窄结果类型。
   * @param pipeline 聚合阶段列表
   * @param options 聚合选项
   */
  aggregate<
    const Stages extends
      readonly [MongoosePipelineStage<Lean>, ...unknown[]] | readonly [],
  >(
    pipeline: Stages & CheckPipeline<Lean, Stages, Schemas>,
    options?: AggregateOptions,
  ): MongooseAggregate<
    ApplyPipeline<Lean, Stages>,
    ApplyPipeline<Lean, Stages>[],
    Schemas,
    MongooseModel<
      Raw,
      Fields,
      Hydrated,
      Lean,
      Schemas,
      HasDefaultSort,
      HasSchemaLean,
      Time
    >
  >;

  /**
   * 创建 Search 索引。
   * Atlas 可用；MongoDB 8.2 起自管 Community / Enterprise 也可用。
   * @param description Search 索引定义
   */
  createSearchIndex(description: {
    /** 索引名。 */
    name?: string;
    /** 索引类型。 */
    type?: 'search' | 'vectorSearch';
    /** 索引定义。 */
    definition: Record<string, unknown>;
  }): Promise<string>;
  /**
   * 创建 schema 上声明的全部 Search 索引。
   * Atlas 可用；MongoDB 8.2 起自管部署也可用。
   */
  createSearchIndexes(): Promise<string[]>;
  /**
   * 列出 Search 索引。
   * Atlas 可用；MongoDB 8.2 起自管部署也可用。
   * @param nameOrOptions 索引名或列表选项
   */
  listSearchIndexes(
    nameOrOptions?: string | mongo.ListSearchIndexesOptions,
  ): Promise<Record<string, unknown>[]>;
  /**
   * 更新 Search 索引。
   * Atlas 可用；MongoDB 8.2 起自管部署也可用。
   * @param name 要更新的索引名
   * @param definition Search 索引定义
   */
  updateSearchIndex(name: string, definition: Record<string, unknown>): Promise<void>;
  /**
   * 删除 Search 索引。
   * Atlas 可用；MongoDB 8.2 起自管部署也可用。
   * @param name 要删除的索引名
   */
  dropSearchIndex(name: string): Promise<void>;
  /** 返回 `数据库名.集合名`。 */
  namespace(): string;
  /**
   * 把模型绑到指定连接，并返回当前严格模型类型。
   * @param connection mongoose 连接
   */
  useConnection(
    connection: Connection,
  ): MongooseModel<
    Raw,
    Fields,
    Hydrated,
    Lean,
    Schemas,
    HasDefaultSort,
    HasSchemaLean,
    Time
  >;
  /**
   * 创建集合并建立索引。
   * mongoose 运行时 resolve `undefined`；官方类型误标成文档。
   */
  init(): Promise<void>;
};
