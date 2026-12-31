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
  MongooseCondition,
  MongooseEquality,
  MongooseInValue,
  CheckExpr,
  MongooseExpr,
  MongooseFilter,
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
  MongooseSortArg,
  NormalizeSelect,
} from './projection';
import type {
  MongooseReplacement,
  MongooseSetFields,
  MongooseSetValue,
  MongooseUpdate,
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
import type { MongooseDocument } from './document';
import type {
  ArrayPath,
  DocumentPath,
  ModPath,
  NumericPath,
  PathValue,
  UpdatePath,
} from './paths';
import type { DefaultsOffOutput } from '../type-d';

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
  raw: Raw;
  fields: Fields;
  hydrated: Hydrated;
  lean: Lean;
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
  projection?: MongooseProjectionArg<DocOf<Raw>> | null;
  sort?: MongooseSortArg<DocOf<Raw>> | null;
  fields?: MongooseProjectionArg<DocOf<Raw>> | null;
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
  explainVersion?: string;
  queryPlanner: mongo.Document;
  executionStats?: mongo.Document;
  queryShapeHash?: string;
  command?: mongo.Document;
  serverInfo?: mongo.Document;
  serverParameters?: mongo.Document;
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

type QueryHydratedDoc<
  Selected,
  Schemas extends Record<string, unknown>,
> = MongooseDocument<Selected, Schemas>;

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
> = HasSchemaLean extends true ? Lean[] : Hydrated[];

type ModelFindOneResult<
  HasSchemaLean extends SchemaLeanMode,
  Hydrated,
  Lean,
> = HasSchemaLean extends true ? Lean | null : Hydrated | null;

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

type SchemasOfHydrated<Hydrated> =
  Hydrated extends MongooseDocument<infer _Raw, infer Schemas>
    ? Schemas extends Record<string, unknown>
      ? Schemas
      : Record<string, AnyField>
    : Record<string, AnyField>;

/**
 * 查找条件。
 * 先交上 `MongooseFilter`，IDE 才能在 `find({ })` 里补全字段和算子；
 * `CheckFilter` 只负责把未知键、非法值收成 `never`，单独拿它当参数类型时补全是空的。
 */
type StrictFilter<Doc, F, Schemas extends Record<string, unknown>> = MongooseFilter<Doc> &
  F &
  CheckFilter<Doc, F> &
  CheckAdditionalFilter<Schemas, F>;

type GeoPoint = readonly [number, number] | { type: string; coordinates: unknown };

type PopulateArg<Doc> =
  | DocumentPath<Doc>
  | readonly DocumentPath<Doc>[]
  | {
      path: DocumentPath<Doc>;
      select?: string | Record<string, unknown>;
      match?: Record<string, unknown>;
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
  result: Result;
  op: Op;
  lean: Lean;
  selected: Selected;
  hasSort: HasSort;
  hasLimit: HasLimit;
  hasDefaultSort: HasDefaultSort;
  schemaLean: SchemaLean;
  projection: Projection;
  currentPath: CurrentPath;
  explain: Explain;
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
  and<const F extends readonly object[]>(
    filters: F & { [K in keyof F]: StrictFilter<DocOf<Raw>, F[K], Schemas> },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  or<const F extends readonly object[]>(
    filters: F & { [K in keyof F]: StrictFilter<DocOf<Raw>, F[K], Schemas> },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  nor<const F extends readonly object[]>(
    filters: F & { [K in keyof F]: StrictFilter<DocOf<Raw>, F[K], Schemas> },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  where<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  where(): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  gt<const Path extends NumericPath<DocOf<Raw>> | DocumentPath<DocOf<Raw>>, const V>(
    path: Path,
    value: V &
      MongooseEquality<DocOf<Raw>, Path> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  gte<const Path extends DocumentPath<DocOf<Raw>>, const V>(
    path: Path,
    value: V &
      MongooseEquality<DocOf<Raw>, Path> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  lt<const Path extends DocumentPath<DocOf<Raw>>, const V>(
    path: Path,
    value: V &
      MongooseEquality<DocOf<Raw>, Path> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  lte<const Path extends DocumentPath<DocOf<Raw>>, const V>(
    path: Path,
    value: V &
      MongooseEquality<DocOf<Raw>, Path> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  ne<const Path extends DocumentPath<DocOf<Raw>>, const V>(
    path: Path,
    value: V &
      MongooseEquality<DocOf<Raw>, Path> &
      CheckAdditionalFilterPath<Schemas, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  in<const Path extends DocumentPath<DocOf<Raw>>, const V extends readonly unknown[]>(
    path: Path,
    value: V &
      readonly MongooseInValue<DocOf<Raw>, Path>[] & {
        [I in keyof V]: CheckAdditionalFilterPath<Schemas, Path, V[I]>;
      },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  nin<const Path extends DocumentPath<DocOf<Raw>>, const V extends readonly unknown[]>(
    path: Path,
    value: V &
      readonly MongooseInValue<DocOf<Raw>, Path>[] & {
        [I in keyof V]: CheckAdditionalFilterPath<Schemas, Path, V[I]>;
      },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  all<const Path extends ArrayPath<DocOf<Raw>>, const V extends readonly unknown[]>(
    path: Path,
    value: V &
      (PathValue<DocOf<Raw>, Path> extends readonly (infer Item)[]
        ? readonly MongooseEquality<{ elem: Item }, 'elem'>[]
        : never) & {
        [I in keyof V]: CheckAdditionalFilterPath<Schemas, `${Path}.${number}`, V[I]>;
      },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  all<const V extends readonly unknown[]>(
    value: [ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>] extends [never]
      ? never
      : V &
          (PathValue<
            DocOf<Raw>,
            ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>
          > extends readonly (infer Item)[]
            ? readonly MongooseEquality<{ elem: Item }, 'elem'>[]
            : never) & {
            [I in keyof V]: CheckAdditionalFilterPath<
              Schemas,
              `${ActiveWherePath<State['currentPath']>}.${number}`,
              V[I]
            >;
          },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  elemMatch<const Path extends ArrayPath<DocOf<Raw>>, const V extends object>(
    path: Path,
    value: V &
      CheckElemMatch<DocOf<Raw>, Path, V> &
      CheckAdditionalFilterPath<Schemas, `${Path}.0`, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  exists(
    path: DocumentPath<DocOf<Raw>>,
    value: boolean,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  exists(
    value: [ActiveWherePath<State['currentPath']>] extends [never] ? never : boolean,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  regex(
    path: DocumentPath<DocOf<Raw>>,
    value: string | RegExp,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  regex(
    value: [ActiveWherePath<State['currentPath']>] extends [never]
      ? never
      : string | RegExp,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  size(
    path: ArrayPath<DocOf<Raw>>,
    value: number,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  size(
    value: [ActiveWherePath<State['currentPath']> & ArrayPath<DocOf<Raw>>] extends [never]
      ? never
      : number,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  mod(
    path: ModPath<DocOf<Raw>>,
    value: readonly [number, number],
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  mod(
    value: [ActiveWherePath<State['currentPath']> & ModPath<DocOf<Raw>>] extends [never]
      ? never
      : readonly [number, number],
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  mod(
    divisor: [ActiveWherePath<State['currentPath']> & ModPath<DocOf<Raw>>] extends [never]
      ? never
      : number,
    remainder: number,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  merge<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
   */
  get<Path extends UpdatePath<DocOf<Raw>>>(
    path: Path,
  ):
    | MongooseSetValue<DocOf<Raw>, WriteOf<Raw, SchemasOfHydrated<Hydrated>>, Path>
    | undefined;
  set<const Path extends UpdatePath<DocOf<Raw>>, const V>(
    path: Path,
    value: MongooseSetValue<DocOf<Raw>, WriteOf<Raw, SchemasOfHydrated<Hydrated>>, Path> &
      V &
      StrictSetPath<Raw, SchemasOfHydrated<Hydrated>, Path, V>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  sort<const Arg extends MongooseSortArg<DocOf<Raw>>>(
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
  skip(val: number): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  select<const Sel extends MongooseSelect<DocOf<Raw>>>(
    arg: Sel & CheckSelect<DocOf<Raw>, Sel>,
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
  projection(): MongooseProjection<DocOf<Raw>> | string | null;
  isPathSelectedInclusive(path: DocumentPath<DocOf<Raw>>): boolean;
  getFilter(): MongooseFilter<DocOf<Raw>>;
  getQuery(): MongooseFilter<DocOf<Raw>>;
  setQuery<const F extends object>(
    filter: StrictFilter<DocOf<Raw>, F, Schemas> | null,
  ): void;
  getUpdate(): UpdateOf<Raw, SchemasOfHydrated<Hydrated>> | null;
  setUpdate<const U extends object>(
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
  ): void;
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
  updateOne<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  updateOne<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  updateMany<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  updateMany<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  replaceOne<
    const R extends ReplacementOf<Raw, SchemasOfHydrated<Hydrated>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    replacement: ReplacementOf<Raw, SchemasOfHydrated<Hydrated>> &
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
  replaceOne<
    const F extends object,
    const R extends ReplacementOf<Raw, SchemasOfHydrated<Hydrated>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: ReplacementOf<Raw, SchemasOfHydrated<Hydrated>> &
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
  findOneAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  findOneAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  findOneAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, SchemasOfHydrated<Hydrated>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: ReplacementOf<Raw, SchemasOfHydrated<Hydrated>> &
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
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, SchemasOfHydrated<Hydrated>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: ReplacementOf<Raw, SchemasOfHydrated<Hydrated>> &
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
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, SchemasOfHydrated<Hydrated>>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: ReplacementOf<Raw, SchemasOfHydrated<Hydrated>> &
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
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U &
      UpdateOf<Raw, SchemasOfHydrated<Hydrated>> &
      StrictUpdate<Raw, SchemasOfHydrated<Hydrated>, U>,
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
  hint(
    hint: string | { [P in DocumentPath<DocOf<Raw>>]?: 1 | -1 },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  allowDiskUse(value: boolean): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  batchSize(val: number): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  clone(): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  collation(
    value: mongo.CollationOptions,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  comment(val: string): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  error(): Error | null;
  error(val: Error | null): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  j(val: boolean | null): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  maxTimeMS(ms: number): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  pre(fn: Function): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  post(fn: Function): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  read(
    mode: string | mongo.ReadPreferenceMode,
    tags?: unknown[],
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  readConcern(level: string): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  sanitizeProjection(value: boolean): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  schemaLevelProjections(
    value: boolean,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  session(
    session: mongo.ClientSession | null,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  tailable(
    bool?: boolean,
    opts?: {
      numberOfRetries?: number;
      tailableRetryInterval?: number;
    },
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  w(val: string | number | null): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  wtimeout(ms: number): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  /**
   * 返回游标。带 options 的 `cursor()` 会 `setOptions` 改写原 Query，类型无法更新；
   * 严格入口只保留无参形式。lean / 投影先走 `lean()` / `select()` / `setOptions()`。
   */
  cursor(): Cursor<CursorItem<State['lean'], State['selected'], Schemas>>;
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
  mongooseOptions(): Omit<QueryOptions<Raw>, 'new' | 'returnOriginal'>;
  $where(
    argument: string | ((this: DocOf<Raw>) => boolean),
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  populate(
    path: PopulateArg<DocOf<Raw>> | readonly PopulateArg<DocOf<Raw>>[],
    select?: string | Record<string, unknown>,
    model?: string,
    match?: Record<string, unknown>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  near(
    path: DocumentPath<DocOf<Raw>>,
    point: GeoPoint,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  within(
    path: DocumentPath<DocOf<Raw>>,
    area: GeoPoint | Record<string, unknown> | readonly (readonly [number, number])[],
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  box(
    path: DocumentPath<DocOf<Raw>>,
    lower: readonly [number, number],
    upper: readonly [number, number],
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  circle(
    path: DocumentPath<DocOf<Raw>>,
    area: Record<string, unknown>,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  polygon(
    path: DocumentPath<DocOf<Raw>>,
    ...points: readonly (readonly [number, number])[]
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  geometry(
    path: DocumentPath<DocOf<Raw>>,
    object: GeoPoint,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
  intersects(
    path: DocumentPath<DocOf<Raw>>,
    geometry?: GeoPoint,
  ): MongooseQuery<Raw, Hydrated, Lean, Schemas, State>;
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
  exec(): Promise<QueryExecResult<State['op'], State['explain'], State['result']>>;
  then: Promise<QueryExecResult<State['op'], State['explain'], State['result']>>['then'];
  catch: Promise<
    QueryExecResult<State['op'], State['explain'], State['result']>
  >['catch'];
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
  match<const F extends object>(
    filter: StrictFilter<Doc, F, Schemas>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  project<const Proj extends MongooseProjectionArg<Doc>>(
    projection: Proj & CheckProjection<Doc, Proj>,
  ): MongooseAggregate<
    ApplyProjection<Doc, Proj>,
    ApplyProjection<Doc, Proj>[],
    Schemas,
    OriginModel
  >;
  project<const Proj extends Record<string, unknown>>(
    projection: Proj & CheckAggregateProjection<Doc, Proj>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $project: Proj }]>,
    ApplyPipeline<Doc, [{ $project: Proj }]>[],
    Schemas,
    OriginModel
  >;
  sort<const Arg extends MongooseSortArg<Doc>>(
    sort: Arg & CheckSort<Doc, Arg>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  limit(n: number): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  skip(n: number): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  count<const Field extends string>(
    field: Field,
  ): MongooseAggregate<
    { [K in Field]: number },
    { [K in Field]: number }[],
    Schemas,
    OriginModel
  >;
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
  group<const Group extends MongooseGroup<Doc>>(
    group: Group & CheckGroup<Doc, Group>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $group: Group }]>,
    ApplyPipeline<Doc, [{ $group: Group }]>[],
    Schemas,
    OriginModel
  >;
  lookup<const Options extends MongooseLookup<Doc>>(
    options: Options & MongooseLookup<Doc>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $lookup: Options }]>,
    ApplyPipeline<Doc, [{ $lookup: Options }]>[],
    Schemas,
    OriginModel
  >;
  addFields<const Fields extends MongooseAddFields<Doc>>(
    fields: Fields & CheckExprFields<Doc, Fields>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $addFields: Fields }]>,
    ApplyPipeline<Doc, [{ $addFields: Fields }]>[],
    Schemas,
    OriginModel
  >;
  sample(size: number): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  out(
    target: string | { db: string; coll: string },
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  facet<const Facets extends MongooseFacet<Doc>>(
    facets: Facets & CheckNamedPipelines<Doc, Facets, Schemas>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $facet: Facets }]>,
    ApplyPipeline<Doc, [{ $facet: Facets }]>[],
    Schemas,
    OriginModel
  >;
  unionWith<const Options extends MongooseUnionWith<Doc>>(
    options: Options & CheckUnionWith<Doc, Options, Schemas>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  graphLookup<const Options extends MongooseGraphLookup<Doc>>(
    options: Options &
      MongooseGraphLookup<Doc> & { startWith: CheckExpr<Doc, Options['startWith']> },
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $graphLookup: Options }]>,
    ApplyPipeline<Doc, [{ $graphLookup: Options }]>[],
    Schemas,
    OriginModel
  >;
  redact<const Expr extends MongooseExpr<Doc>>(
    expression: Expr & CheckExpr<Doc, Expr>,
    thenExpr: '$$DESCEND' | '$$PRUNE' | '$$KEEP' | MongooseExpr<Doc>,
    elseExpr: '$$DESCEND' | '$$PRUNE' | '$$KEEP' | MongooseExpr<Doc>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  replaceRoot<const Root extends `$${DocumentPath<Doc>}` | Record<string, unknown>>(
    newRoot: Root & CheckExpr<Doc, Root>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $replaceRoot: { newRoot: Root } }]>,
    ApplyPipeline<Doc, [{ $replaceRoot: { newRoot: Root } }]>[],
    Schemas,
    OriginModel
  >;
  near<const Options extends MongooseGeoNear<Doc>>(
    options: Options & MongooseGeoNear<Doc>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $geoNear: Options }]>,
    ApplyPipeline<Doc, [{ $geoNear: Options }]>[],
    Schemas,
    OriginModel
  >;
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
   */
  search(
    options: MongooseSearch<Doc>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * `$vectorSearch`。
   * Atlas 自 MongoDB 6.0.11 起可用；MongoDB 8.2 起自管部署也可用。
   */
  vectorSearch(
    options: MongooseVectorSearch<Doc>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /** `$rankFusion`。MongoDB 8.0 起可用。 */
  rankFusion<const Options extends MongooseRankFusion<Doc>>(
    options: Options & CheckFusionPipelines<Doc, Options, Schemas>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /** `$scoreFusion`。MongoDB 8.3 起可用。 */
  scoreFusion<const Options extends MongooseScoreFusion<Doc>>(
    options: Options & CheckFusionPipelines<Doc, Options, Schemas>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /**
   * `$rerank`。
   * Atlas 专用，MongoDB 9.0 起可用；自管部署不可用。
   */
  rerank(
    options: MongooseRerank<Doc>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /** MongoDB 5.1 起可用。 */
  densify(
    options: MongooseDensify<Doc>,
  ): MongooseAggregate<Doc, Doc[], Schemas, OriginModel>;
  /** MongoDB 5.3 起可用。 */
  fill<const Options extends MongooseFill<Doc>>(
    options: Options & CheckFill<Doc, Options>,
  ): MongooseAggregate<
    ApplyPipeline<Doc, [{ $fill: Options }]>,
    ApplyPipeline<Doc, [{ $fill: Options }]>[],
    Schemas,
    OriginModel
  >;
  append<const Stages extends readonly unknown[]>(
    ...stages: Stages & CheckPipeline<Doc, Stages, Schemas>
  ): MongooseAggregate<
    ApplyPipeline<Doc, Stages>,
    ApplyPipeline<Doc, Stages>[],
    Schemas,
    OriginModel
  >;
  exec(): Promise<Result>;
  then: Promise<Result>['then'];
  catch: Promise<Result>['catch'];
  finally: Promise<Result>['finally'];
  [Symbol.asyncIterator](): AsyncIterableIterator<Result[number]>;
  hint(
    value: string | { [P in DocumentPath<Doc>]?: 1 | -1 },
  ): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  allowDiskUse(value: boolean): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  collation(
    options: mongo.CollationOptions,
  ): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  read(
    pref: mongo.ReadPreferenceLike,
  ): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  readConcern(level: string): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  option(value: AggregateOptions): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  session(
    session: mongo.ClientSession | null,
  ): MongooseAggregate<Doc, Result, Schemas, OriginModel>;
  cursor(
    options?: AggregateCursorOptions,
  ): Cursor<Result extends readonly (infer Item)[] ? Item : Result>;
  /** mongoose 返回聚合绑定的原始 Model，与当前 pipeline 文档形状无关。 */
  model(): OriginModel;
  /**
   * mongoose 写入新 Model 后返回该 Model，而不是 Aggregate。
   * 严格入口只接受当前模型；换模型走 `raw`。
   */
  model(model: OriginModel): OriginModel;
  /** 聚合 `explain()` 立即执行，返回执行计划。 */
  explain(): Promise<QueryExplainResult>;
  explain(verbosity: mongo.ExplainVerbosityLike): Promise<QueryExplainResult>;
} & Omit<
  Aggregate<Result>,
  LooseAggregateKeys | 'then' | 'catch' | 'finally' | 'exec' | 'hint'
>;

type BulkWriteInsertOptions = {
  skipValidation?: boolean;
  timestamps?: boolean;
};

type BulkWriteUpdateOptions = BulkWriteInsertOptions & {
  arrayFilters?: mongo.Document[];
  collation?: mongo.CollationOptions;
  hint?: mongo.Hint;
  sort?: mongo.Sort;
  upsert?: boolean;
  overwriteImmutable?: boolean;
  setDefaultsOnInsert?: boolean;
};

type BulkWriteReplaceOptions = BulkWriteInsertOptions & {
  collation?: mongo.CollationOptions;
  hint?: mongo.Hint;
  sort?: mongo.Sort;
  upsert?: boolean;
  overwriteImmutable?: boolean;
  setDefaultsOnInsert?: boolean;
};

type BulkWriteDeleteOptions = {
  collation?: mongo.CollationOptions;
  hint?: mongo.Hint;
};

export type MongooseBulkWriteOperation<
  Doc,
  Schemas extends Record<string, unknown> = Record<string, AnyField>,
> =
  | { insertOne: { document: MongooseCreate<Doc, Schemas> } & BulkWriteInsertOptions }
  | {
      updateOne: {
        filter: MongooseFilter<Doc>;
        update: MongooseUpdate<Doc, MongooseCreate<Doc, Schemas>>;
      } & BulkWriteUpdateOptions;
    }
  | {
      updateMany: {
        filter: MongooseFilter<Doc>;
        update: MongooseUpdate<Doc, MongooseCreate<Doc, Schemas>>;
      } & BulkWriteUpdateOptions;
    }
  | {
      replaceOne: {
        filter: MongooseFilter<Doc>;
        replacement: MongooseReplacement<Doc, MongooseCreate<Doc, Schemas>>;
      } & BulkWriteReplaceOptions;
    }
  | { deleteOne: { filter: MongooseFilter<Doc> } & BulkWriteDeleteOptions }
  | { deleteMany: { filter: MongooseFilter<Doc> } & BulkWriteDeleteOptions };

type StrictBulkFilter<
  Doc,
  Schemas extends Record<string, unknown>,
  F,
> = MongooseFilter<Doc> & F & CheckFilter<Doc, F> & CheckAdditionalFilter<Schemas, F>;

type CheckBulkUpdate<Raw, Schemas extends Record<string, unknown>, U> = StrictUpdate<
  Raw,
  Schemas,
  U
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
            update: U &
              MongooseUpdate<Doc, MongooseCreate<Doc, Schemas>> &
              CheckBulkUpdate<Raw, Schemas, U>;
          };
        }
      : never
    : Op extends { updateMany: infer Update }
      ? Update extends { filter: infer F; update: infer U }
        ? {
            updateMany: Omit<Update, 'filter' | 'update'> & {
              filter: StrictBulkFilter<Doc, Schemas, F>;
              update: U &
                MongooseUpdate<Doc, MongooseCreate<Doc, Schemas>> &
                CheckBulkUpdate<Raw, Schemas, U>;
            };
          }
        : never
      : Op extends { replaceOne: infer Replace }
        ? Replace extends { filter: infer F; replacement: infer R }
          ? {
              replaceOne: Omit<Replace, 'filter' | 'replacement'> & {
                filter: StrictBulkFilter<Doc, Schemas, F>;
                replacement: MongooseReplacement<Doc, MongooseCreate<Doc, Schemas>> &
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
  new (): MongooseDocument<
    InitDocShape<Raw, MongooseInitResult<DocOf<Raw>, Schemas, {}>>,
    Schemas
  >;
  new <const T extends MongooseCreate<Raw, Schemas>>(
    doc: MongooseCreate<Raw, Schemas> & StrictWrite<Raw, Schemas, T>,
  ): MongooseDocument<
    InitDocShape<Raw, MongooseInitResult<DocOf<Raw>, Schemas, T>>,
    Schemas
  >;
  readonly [mongooseModelBrand]: MongooseModelBrand<Raw, Fields, Hydrated, Lean, Schemas>;
  /**
   * 原始 mongoose Model。
   * 默认查询入口按字段表做严格类型检查；动态条件或官方松类型走这里。
   */
  readonly raw: Model<Raw, {}, {}, {}, Hydrated, Fields, Lean>;

  create(): Promise<null>;
  create<const T extends MongooseCreate<Raw, Schemas>>(
    doc: StrictWrite<Raw, Schemas, T>,
  ): Promise<Hydrated>;
  create<const T extends readonly MongooseCreate<Raw, Schemas>[]>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: CreateOptions & { aggregateErrors: true },
  ): Promise<(Hydrated | Error)[]>;
  create<const T extends readonly MongooseCreate<Raw, Schemas>[]>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: CreateOptions & { aggregateErrors: boolean },
  ): Promise<Hydrated[] | (Hydrated | Error)[]>;
  create<
    const T extends readonly MongooseCreate<Raw, Schemas>[],
    const Opts extends CreateOptions = {},
  >(
    docs: StrictWrite<Raw, Schemas, T>,
    options?: Opts,
  ): Promise<CreateAggregateResult<Opts, Hydrated>>;
  create<const T extends readonly MongooseCreate<Raw, Schemas>[]>(
    ...docs: StrictWrite<Raw, Schemas, T>
  ): Promise<Hydrated[]>;

  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: true; rawResult: true },
  ): Promise<
    mongo.InsertManyResult<
      InsertManyLeanDoc<Raw, T extends readonly (infer Item)[] ? Item : T>
    >
  >;
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: boolean; rawResult: true },
  ): Promise<
    | mongo.InsertManyResult<
        InsertManyLeanDoc<Raw, T extends readonly (infer Item)[] ? Item : T>
      >
    | mongo.InsertManyResult<Hydrated>
  >;
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { rawResult: true },
  ): Promise<mongo.InsertManyResult<Hydrated>>;
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: true; rawResult: boolean },
  ): Promise<
    | InsertManyLeanResult<Raw, T>
    | mongo.InsertManyResult<
        InsertManyLeanDoc<Raw, T extends readonly (infer Item)[] ? Item : T>
      >
  >;
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: true },
  ): Promise<InsertManyLeanResult<Raw, T>>;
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
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { lean: boolean },
  ): Promise<Hydrated[] | InsertManyLeanResult<Raw, T>>;
  insertMany<const T extends MongooseInsertManyArg<Raw, Schemas>>(
    docs: StrictWrite<Raw, Schemas, T>,
    options: InsertManyOptions & { rawResult: boolean },
  ): Promise<Hydrated[] | mongo.InsertManyResult<Hydrated>>;
  insertMany<
    const T extends MongooseInsertManyArg<Raw, Schemas>,
    const Opts extends InsertManyOptions = {},
  >(
    docs: StrictWrite<Raw, Schemas, T>,
    options?: Opts,
  ): Promise<InsertManyOptionResult<Raw, Hydrated, T, Opts>>;

  insertOne(doc: Hydrated, options?: SaveOptions): Promise<Hydrated>;
  insertOne<Doc extends { save: (...args: never[]) => unknown }>(
    doc: Doc,
    options?: SaveOptions,
  ): Promise<Hydrated>;
  insertOne<const T extends MongooseCreate<Raw, Schemas>>(
    doc: StrictWrite<Raw, Schemas, T>,
    options?: SaveOptions,
  ): Promise<Hydrated>;

  hydrate<
    const T extends MongoosePartialWrite<Raw, Schemas>,
    const Opts extends MongooseHydrateOptions = {},
  >(
    obj: StrictWrite<Raw, Schemas, T>,
    projection?: null,
    options?: Opts,
  ): MongooseDocument<HydrateResultDoc<Raw, Schemas, T, Opts>, Schemas>;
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

  validate<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
  ): Promise<MongooseCastObjectResult<DocOf<Raw>, T>>;
  validate<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
    pathsOrOptions:
      | DocumentPath<DocOf<Raw>>
      | readonly DocumentPath<DocOf<Raw>>[]
      | { pathsToSkip?: DocumentPath<DocOf<Raw>> | readonly DocumentPath<DocOf<Raw>>[] },
  ): Promise<MongooseCastObjectResult<DocOf<Raw>, T>>;

  castObject<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
  ): MongooseCastObjectResult<DocOf<Raw>, T>;
  castObject<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
    options: { ignoreCastErrors: true },
  ): MongooseCastObjectIgnoreErrorsResult<DocOf<Raw>, T>;
  castObject<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
    options: { ignoreCastErrors?: false },
  ): MongooseCastObjectResult<DocOf<Raw>, T>;
  castObject<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
    options: { ignoreCastErrors?: boolean },
  ):
    | MongooseCastObjectResult<DocOf<Raw>, T>
    | MongooseCastObjectIgnoreErrorsResult<DocOf<Raw>, T>;

  applyDefaults<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
  ): MongooseApplyDefaultsResult<DocOf<Raw>, Schemas, T>;
  applyVirtuals<const T extends MongoosePartialWrite<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
    virtualsToApply?: readonly DocumentPath<DocOf<Raw>>[],
  ): MongoosePartialWrite<Raw, Schemas>;
  applyTimestamps<
    const T extends MongoosePartialWrite<Raw, Schemas>,
    const Opts extends { isUpdate?: boolean; currentTime?: () => Date } = {},
  >(
    obj: StrictWrite<Raw, Schemas, T>,
    options?: Opts,
  ): MongooseApplyTimestampsResult<T, Time, Opts, Schemas>;

  populate<Docs>(
    docs: Docs & CheckPopulateDocs<Docs, Lean>,
    options: PopulateArg<DocOf<Raw>> | readonly PopulateArg<DocOf<Raw>>[],
  ): Promise<Docs>;

  watch<const Pipeline extends readonly unknown[]>(
    pipeline?: Pipeline & CheckPipeline<MongooseChangeStreamEvent<DocOf<Raw>>, Pipeline>,
    options?: mongo.ChangeStreamOptions & { hydrate?: boolean },
  ): mongo.ChangeStream;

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

  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & UpdateOf<Raw, Schemas> & StrictUpdate<Raw, Schemas, U>,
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
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & UpdateOf<Raw, Schemas> & StrictUpdate<Raw, Schemas, U>,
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
  findOneAndUpdate<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & UpdateOf<Raw, Schemas> & StrictUpdate<Raw, Schemas, U>,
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
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, Schemas>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: ReplacementOf<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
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
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, Schemas>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: ReplacementOf<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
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
  findOneAndReplace<
    const F extends object,
    const R extends ReplacementOf<Raw, Schemas>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: ReplacementOf<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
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

  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U & UpdateOf<Raw, Schemas> & StrictUpdate<Raw, Schemas, U>,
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
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U & UpdateOf<Raw, Schemas> & StrictUpdate<Raw, Schemas, U>,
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
  findByIdAndUpdate<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    id: IdValue<DocOf<Raw>>,
    update: U & UpdateOf<Raw, Schemas> & StrictUpdate<Raw, Schemas, U>,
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

  updateOne<const U extends object, const Opts extends QueryOpts<Raw> = {}>(
    update: U & UpdateOf<Raw, Schemas> & StrictUpdate<Raw, Schemas, U>,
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
  updateOne<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & UpdateOf<Raw, Schemas> & StrictUpdate<Raw, Schemas, U>,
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
  updateMany<
    const F extends object,
    const U extends object,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    update: U & UpdateOf<Raw, Schemas> & StrictUpdate<Raw, Schemas, U>,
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
  replaceOne<
    const R extends ReplacementOf<Raw, Schemas>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    replacement: ReplacementOf<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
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

  replaceOne<
    const F extends object,
    const R extends ReplacementOf<Raw, Schemas>,
    const Opts extends QueryOpts<Raw> = {},
  >(
    filter: StrictFilter<DocOf<Raw>, F, Schemas>,
    replacement: ReplacementOf<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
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

  bulkWrite<const T extends readonly MongooseBulkWriteOperation<DocOf<Raw>, Schemas>[]>(
    writes: StrictBulkWrite<Raw, Schemas, DocOf<Raw>, T>,
    options?: mongo.BulkWriteOptions & MongooseBulkWriteOptions,
  ): Promise<mongo.BulkWriteResult>;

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
   */
  createSearchIndex(description: {
    name?: string;
    type?: 'search' | 'vectorSearch';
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
   */
  listSearchIndexes(
    nameOrOptions?: string | mongo.ListSearchIndexesOptions,
  ): Promise<Record<string, unknown>[]>;
  /**
   * 更新 Search 索引。
   * Atlas 可用；MongoDB 8.2 起自管部署也可用。
   */
  updateSearchIndex(name: string, definition: Record<string, unknown>): Promise<void>;
  /**
   * 删除 Search 索引。
   * Atlas 可用；MongoDB 8.2 起自管部署也可用。
   */
  dropSearchIndex(name: string): Promise<void>;
  /** 返回 `数据库名.集合名`。 */
  namespace(): string;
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
