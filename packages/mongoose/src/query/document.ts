import type { AnyField } from '../field/field';
import type {
  HydratedDocument,
  mongo,
  QueryOptions,
  SaveOptions,
  UpdateWriteOpResult,
} from 'mongoose';
import type { DocumentPath, NumericPath, PathValue, QueryDocument } from './paths';
import type { MongooseQuery, QueryExplainFlag, QueryState } from './model';
import type {
  MongooseReplacement,
  MongooseSetFields,
  MongooseSetValue,
  MongooseUpdate,
} from './update';
import type {
  MongooseCreate,
  StrictSetPath,
  StrictSetValues,
  StrictUpdate,
  StrictWrite,
} from './write';

type DocumentQueryOptions = Omit<QueryOptions, 'new' | 'returnOriginal'>;

/** mongoose 9 默认拒绝数组更新；pipeline 必须显式打开 `updatePipeline: true`。 */
type DocumentUpdateOptionArgs<U, Opts> = [U] extends [readonly unknown[]]
  ? [options: Opts & DocumentQueryOptions & { updatePipeline: true }]
  : [options?: (Opts & DocumentQueryOptions) | null];

type LooseDocumentKeys =
  | 'get'
  | 'set'
  | '$set'
  | 'overwrite'
  | 'populate'
  | 'populated'
  | 'updateOne'
  | 'replaceOne'
  | 'deleteOne'
  | '$inc'
  | 'markModified'
  | 'unmarkModified'
  | 'isModified'
  | 'isDirectModified'
  | 'model'
  | '$model'
  | '$clearModifiedPaths'
  | '$clone'
  | '$init'
  | '$restoreModifiedPathsSnapshot'
  | '$timestamps'
  | 'increment'
  | 'init'
  | 'save'
  | 'depopulate'
  | '$assertPopulated'
  | '$isModified'
  | 'isSelected'
  | 'isDirectSelected'
  | 'isInit'
  | 'invalidate'
  | '$ignore'
  | '$populated'
  | '$isDefault'
  | '$isEmpty'
  | '$isValid'
  | '$markValid'
  | '$parent'
  | '$getAllSubdocs'
  | '$getPopulatedDocs'
  | 'validate'
  | '$validate'
  | 'validateSync'
  | 'getChanges';

type DocumentPathValue<Raw, Path extends DocumentPath<QueryDocument<Raw>>> = PathValue<
  QueryDocument<Raw>,
  Path
>;

type DocumentValidateOptions<Raw> = {
  pathsToSkip?:
    DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[];
  middleware?: boolean | { pre?: boolean; post?: boolean };
};

/**
 * 查询返回的 hydrated 文档。
 * `get` / `set` / `populate` 等路径参数只接受当前模型路径。
 */
export type MongooseDocument<
  Raw,
  Schemas extends Record<string, unknown> = Record<string, AnyField>,
> = Omit<HydratedDocument<Raw>, LooseDocumentKeys> & {
  get<Path extends DocumentPath<QueryDocument<Raw>>>(
    path: Path,
  ): DocumentPathValue<Raw, Path>;
  set<const Path extends DocumentPath<QueryDocument<Raw>>, const V>(
    path: Path,
    value: MongooseSetValue<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>, Path> &
      V &
      StrictSetPath<Raw, Schemas, Path, V>,
  ): MongooseDocument<Raw, Schemas>;
  set<
    const V extends MongooseSetFields<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>>,
  >(
    values: V &
      MongooseSetFields<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>> &
      StrictSetValues<Raw, Schemas, V>,
  ): MongooseDocument<Raw, Schemas>;
  $set<const Path extends DocumentPath<QueryDocument<Raw>>, const V>(
    path: Path,
    value: MongooseSetValue<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>, Path> &
      V &
      StrictSetPath<Raw, Schemas, Path, V>,
  ): MongooseDocument<Raw, Schemas>;
  $set<
    const V extends MongooseSetFields<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>>,
  >(
    values: V &
      MongooseSetFields<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>> &
      StrictSetValues<Raw, Schemas, V>,
  ): MongooseDocument<Raw, Schemas>;
  overwrite<const T extends MongooseCreate<Raw, Schemas>>(
    obj: StrictWrite<Raw, Schemas, T>,
  ): MongooseDocument<Raw, Schemas>;
  $inc(
    path: NumericPath<QueryDocument<Raw>> | readonly NumericPath<QueryDocument<Raw>>[],
    val?: number,
  ): MongooseDocument<Raw, Schemas>;
  populate(
    path:
      | DocumentPath<QueryDocument<Raw>>
      | readonly DocumentPath<QueryDocument<Raw>>[]
      | {
          path: DocumentPath<QueryDocument<Raw>>;
          select?: string | Record<string, unknown>;
          match?: Record<string, unknown>;
          model?: string;
        },
  ): Promise<MongooseDocument<Raw, Schemas>>;
  populated(path: DocumentPath<QueryDocument<Raw>>): unknown;
  updateOne<const U extends object, const Opts extends DocumentQueryOptions = {}>(
    update: U &
      MongooseUpdate<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>> &
      StrictUpdate<Raw, Schemas, U>,
    ...options: DocumentUpdateOptionArgs<U, Opts>
  ): MongooseQuery<
    Raw,
    MongooseDocument<Raw, Schemas>,
    QueryDocument<Raw>,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'updateOne',
      false,
      QueryDocument<Raw>,
      false,
      false,
      false,
      false,
      {},
      never,
      QueryExplainFlag<Opts, false>
    >
  >;
  replaceOne<
    const R extends MongooseReplacement<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>>,
    const Opts extends DocumentQueryOptions = {},
  >(
    replacement: MongooseReplacement<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>> &
      StrictWrite<Raw, Schemas, R>,
    options?: (Opts & DocumentQueryOptions) | null,
  ): MongooseQuery<
    Raw,
    MongooseDocument<Raw, Schemas>,
    QueryDocument<Raw>,
    Schemas,
    QueryState<
      UpdateWriteOpResult,
      'replaceOne',
      false,
      QueryDocument<Raw>,
      false,
      false,
      false,
      false,
      {},
      never,
      QueryExplainFlag<Opts, false>
    >
  >;
  deleteOne<const Opts extends DocumentQueryOptions = {}>(
    options?: (Opts & DocumentQueryOptions) | null,
  ): MongooseQuery<
    Raw,
    MongooseDocument<Raw, Schemas>,
    QueryDocument<Raw>,
    Schemas,
    QueryState<
      mongo.DeleteResult,
      'deleteOne',
      false,
      QueryDocument<Raw>,
      false,
      false,
      false,
      false,
      {},
      never,
      QueryExplainFlag<Opts, false>
    >
  >;
  /**
   * 标记路径已修改。
   * Mixed 以及 additional 动态键的深层原地修改不会被自动追踪，改完后需要调用本方法。
   */
  markModified(path: DocumentPath<QueryDocument<Raw>>): void;
  unmarkModified(path: DocumentPath<QueryDocument<Raw>>): void;
  isModified(
    path?: DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
  ): boolean;
  isDirectModified(
    path: DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
  ): boolean;
  $isModified(
    path?: DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
    options?: { ignoreAtomics?: boolean } | null,
  ): boolean;
  isSelected(path: DocumentPath<QueryDocument<Raw>>): boolean;
  isDirectSelected(path: DocumentPath<QueryDocument<Raw>>): boolean;
  isInit(path: DocumentPath<QueryDocument<Raw>>): boolean;
  invalidate(
    path: DocumentPath<QueryDocument<Raw>>,
    errorMsg: string | Error,
    value?: unknown,
    kind?: string,
  ): Error | null;
  $ignore(path: DocumentPath<QueryDocument<Raw>>): void;
  $populated(path: DocumentPath<QueryDocument<Raw>>): unknown;
  $isDefault(path?: DocumentPath<QueryDocument<Raw>>): boolean;
  $isEmpty(path: DocumentPath<QueryDocument<Raw>>): boolean;
  $isValid(path: DocumentPath<QueryDocument<Raw>>): boolean;
  $markValid(path: DocumentPath<QueryDocument<Raw>>): void;
  $clearModifiedPaths(): MongooseDocument<Raw, Schemas>;
  $clone(): MongooseDocument<Raw, Schemas>;
  $init(obj: object, opts?: object): MongooseDocument<Raw, Schemas>;
  $restoreModifiedPathsSnapshot(snapshot: object): MongooseDocument<Raw, Schemas>;
  $timestamps(): ReturnType<HydratedDocument<Raw>['$timestamps']>;
  $timestamps(value: boolean | null): MongooseDocument<Raw, Schemas>;
  increment(): MongooseDocument<Raw, Schemas>;
  init(obj: object, opts?: object): MongooseDocument<Raw, Schemas>;
  save(options?: SaveOptions): Promise<MongooseDocument<Raw, Schemas>>;
  depopulate(
    path?: DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
  ): MongooseDocument<Raw, Schemas>;
  $assertPopulated(
    path: DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
    values?: object,
  ): MongooseDocument<Raw, Schemas>;
  validate(
    pathsToValidate?:
      DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
    options?: DocumentValidateOptions<Raw>,
  ): Promise<void>;
  validate(options: DocumentValidateOptions<Raw>): Promise<void>;
  $validate(
    pathsToValidate?:
      DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
    options?: DocumentValidateOptions<Raw>,
  ): Promise<void>;
  $validate(options: DocumentValidateOptions<Raw>): Promise<void>;
};
