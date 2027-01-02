import type { AnyField } from '../field/field';
import type {
  HydratedDocument,
  mongo,
  QueryOptions,
  SaveOptions,
  UpdateWriteOpResult,
} from 'mongoose';
import type { DocumentPath, NumericPath, PathValue, QueryDocument } from './paths';
import type {
  MongooseQuery,
  QueryExplainFlag,
  QueryState,
  StrictUpdateArg,
} from './model';
import type { MongooseReplacement, MongooseSetFields, MongooseSetValue } from './update';
import type {
  MongooseCreate,
  StrictSetPath,
  StrictSetValues,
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
  /** 跳过校验的路径。 */
  pathsToSkip?:
    DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[];
  /** 是否运行校验中间件。 */
  middleware?: boolean | { pre?: boolean; post?: boolean };
};

/**
 * 文档类型上的原始字段与 schema 表。
 * 只用于推断，避免从整份 hydrated 交叉类型里反推 `Raw`。
 */
export declare const mongooseDocumentBrand: unique symbol;

export type MongooseDocumentBrand<
  Raw,
  Schemas extends Record<string, unknown> = Record<string, AnyField>,
> = {
  /** 原始文档形状。 */
  readonly raw: Raw;
  /** schema 字段表。 */
  readonly schemas: Schemas;
};

/** 展开文档字段，hover 先看到 `{ title: string }` 这类取值。 */
type ShowRaw<T> = { [K in keyof T]: T[K] } & {};

/**
 * 查询返回的 hydrated 文档。
 * `get` / `set` / `populate` 等路径参数只接受当前模型路径。
 */
export type MongooseDocument<
  Raw,
  Schemas extends Record<string, unknown> = Record<string, AnyField>,
> = ShowRaw<QueryDocument<Raw>> &
  Omit<HydratedDocument<Raw>, LooseDocumentKeys> & {
    /** 内部标记，用于推断文档形状。不要读写。 */
    readonly [mongooseDocumentBrand]: MongooseDocumentBrand<Raw, Schemas>;
    /**
     * 读取路径值。只接受当前模型路径。
     * @param path 当前模型上的文档路径
     */
    get<Path extends DocumentPath<QueryDocument<Raw>>>(
      path: Path,
    ): DocumentPathValue<Raw, Path>;
    /**
     * 写入路径或字段表。只接受当前模型路径。
     * @param path 当前模型上的文档路径
     * @param value 该路径的写入值
     */
    set<const Path extends DocumentPath<QueryDocument<Raw>>, const V>(
      path: Path,
      value: MongooseSetValue<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>, Path> &
        V &
        StrictSetPath<Raw, Schemas, Path, V>,
    ): MongooseDocument<Raw, Schemas>;
    /**
     * 写入路径或字段表。只接受当前模型路径。
     * @param values 要写入的字段表
     */
    set<
      const V extends MongooseSetFields<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>>,
    >(
      values: V &
        MongooseSetFields<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>> &
        StrictSetValues<Raw, Schemas, V>,
    ): MongooseDocument<Raw, Schemas>;
    /**
     * 写入路径或字段表，与 `set` 相同。
     * @param path 当前模型上的文档路径
     * @param value 该路径的写入值
     */
    $set<const Path extends DocumentPath<QueryDocument<Raw>>, const V>(
      path: Path,
      value: MongooseSetValue<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>, Path> &
        V &
        StrictSetPath<Raw, Schemas, Path, V>,
    ): MongooseDocument<Raw, Schemas>;
    /**
     * 写入路径或字段表，与 `set` 相同。
     * @param values 要写入的字段表
     */
    $set<
      const V extends MongooseSetFields<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>>,
    >(
      values: V &
        MongooseSetFields<QueryDocument<Raw>, MongooseCreate<Raw, Schemas>> &
        StrictSetValues<Raw, Schemas, V>,
    ): MongooseDocument<Raw, Schemas>;
    /**
     * 用整份写入对象覆盖当前文档字段。
     * @param obj 覆盖用的整份写入文档
     */
    overwrite<const T extends MongooseCreate<Raw, Schemas>>(
      obj: StrictWrite<Raw, Schemas, T>,
    ): MongooseDocument<Raw, Schemas>;
    /**
     * 给数值路径加上指定值。省略增量时 mongoose 按 `1` 处理。
     * @param path 数值路径，或路径列表
     * @param val 增量，省略时按 `1`
     */
    $inc(
      path: NumericPath<QueryDocument<Raw>> | readonly NumericPath<QueryDocument<Raw>>[],
      val?: number,
    ): MongooseDocument<Raw, Schemas>;
    /**
     * 填充关联路径。
     * @param path 要填充的路径，或填充选项
     */
    populate(
      path:
        | DocumentPath<QueryDocument<Raw>>
        | readonly DocumentPath<QueryDocument<Raw>>[]
        | {
            /** 要填充的路径。 */
            path: DocumentPath<QueryDocument<Raw>>;
            /** 关联文档投影。 */
            select?: string | Record<string, unknown>;
            /** 关联文档过滤条件。 */
            match?: Record<string, unknown>;
            /** 关联模型名。 */
            model?: string;
          },
    ): Promise<MongooseDocument<Raw, Schemas>>;
    /**
     * 读取路径当前的填充值。未填充时返回 `undefined`。
     * @param path 当前模型上的文档路径
     */
    populated(path: DocumentPath<QueryDocument<Raw>>): unknown;
    /**
     * 按当前文档更新一条记录。
     * @param update 更新文档，至少包含一个更新算子
     * @param options 更新选项。pipeline 更新必须带 `updatePipeline: true`
     */
    updateOne<const U extends object, const Opts extends DocumentQueryOptions = {}>(
      update: U & StrictUpdateArg<Raw, Schemas, U>,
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
    /**
     * 用整份文档替换当前记录。
     * @param replacement 替换用的整份写入文档
     * @param options 更新选项
     */
    replaceOne<
      const R extends MongooseReplacement<
        QueryDocument<Raw>,
        MongooseCreate<Raw, Schemas>
      >,
      const Opts extends DocumentQueryOptions = {},
    >(
      replacement: MongooseCreate<Raw, Schemas> & StrictWrite<Raw, Schemas, R>,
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
    /**
     * 删除当前文档。
     * @param options 删除选项
     */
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
     * @param path 当前模型上的文档路径
     */
    markModified(path: DocumentPath<QueryDocument<Raw>>): void;
    /**
     * 取消路径的已修改标记。
     * @param path 当前模型上的文档路径
     */
    unmarkModified(path: DocumentPath<QueryDocument<Raw>>): void;
    /**
     * 判断文档或指定路径是否已修改。
     * @param path 要检查的路径；省略时检查整份文档
     */
    isModified(
      path?:
        DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
    ): boolean;
    /**
     * 判断路径是否被直接修改，不含子路径。
     * @param path 当前模型上的文档路径
     */
    isDirectModified(
      path:
        DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
    ): boolean;
    /**
     * 判断文档或指定路径是否已修改。
     * @param path 要检查的路径；省略时检查整份文档
     * @param options 可设置 `ignoreAtomics` 忽略原子更新
     */
    $isModified(
      path?:
        DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
      options?: {
        /** 是否忽略原子更新。 */
        ignoreAtomics?: boolean;
      } | null,
    ): boolean;
    /**
     * 判断路径是否被当前投影选出。
     * @param path 当前模型上的文档路径
     */
    isSelected(path: DocumentPath<QueryDocument<Raw>>): boolean;
    /**
     * 判断路径是否被直接选出，不含子路径。
     * @param path 当前模型上的文档路径
     */
    isDirectSelected(path: DocumentPath<QueryDocument<Raw>>): boolean;
    /**
     * 判断路径是否已初始化。
     * @param path 当前模型上的文档路径
     */
    isInit(path: DocumentPath<QueryDocument<Raw>>): boolean;
    /**
     * 把路径标为校验失败。
     * @param path 校验失败的路径
     * @param errorMsg 校验失败信息
     * @param value 导致失败的值
     * @param kind 校验失败类型
     */
    invalidate(
      path: DocumentPath<QueryDocument<Raw>>,
      errorMsg: string | Error,
      value?: unknown,
      kind?: string,
    ): Error | null;
    /**
     * 忽略该路径，后续保存时不写入。
     * @param path 当前模型上的文档路径
     */
    $ignore(path: DocumentPath<QueryDocument<Raw>>): void;
    /**
     * 读取路径当前的填充值。
     * @param path 当前模型上的文档路径
     */
    $populated(path: DocumentPath<QueryDocument<Raw>>): unknown;
    /**
     * 判断路径是否仍是默认值。
     * @param path 要检查的路径；省略时检查整份文档
     */
    $isDefault(path?: DocumentPath<QueryDocument<Raw>>): boolean;
    /**
     * 判断路径是否为空。
     * @param path 当前模型上的文档路径
     */
    $isEmpty(path: DocumentPath<QueryDocument<Raw>>): boolean;
    /**
     * 判断路径当前是否通过校验。
     * @param path 当前模型上的文档路径
     */
    $isValid(path: DocumentPath<QueryDocument<Raw>>): boolean;
    /**
     * 把路径标为校验通过。
     * @param path 当前模型上的文档路径
     */
    $markValid(path: DocumentPath<QueryDocument<Raw>>): void;
    /** 清除全部已修改标记。 */
    $clearModifiedPaths(): MongooseDocument<Raw, Schemas>;
    /** 复制当前文档。 */
    $clone(): MongooseDocument<Raw, Schemas>;
    /**
     * 用普通对象初始化文档。
     * @param obj 用于初始化的普通对象
     * @param opts 初始化选项
     */
    $init(obj: object, opts?: object): MongooseDocument<Raw, Schemas>;
    /**
     * 恢复已修改路径快照。
     * @param snapshot 已修改路径快照
     */
    $restoreModifiedPathsSnapshot(snapshot: object): MongooseDocument<Raw, Schemas>;
    /** 读取或设置是否启用 timestamps。 */
    $timestamps(): ReturnType<HydratedDocument<Raw>['$timestamps']>;
    /**
     * 读取或设置是否启用 timestamps。
     * @param value `true` / `false` 开关 timestamps；`null` 恢复默认
     */
    $timestamps(value: boolean | null): MongooseDocument<Raw, Schemas>;
    /** 把版本相关计数加一。本模型关闭了 `versionKey`，一般用不到。 */
    increment(): MongooseDocument<Raw, Schemas>;
    /**
     * 用普通对象初始化文档。
     * @param obj 用于初始化的普通对象
     * @param opts 初始化选项
     */
    init(obj: object, opts?: object): MongooseDocument<Raw, Schemas>;
    /**
     * 保存当前文档。
     * @param options 保存选项
     */
    save(options?: SaveOptions): Promise<MongooseDocument<Raw, Schemas>>;
    /**
     * 取消路径填充，恢复成原始引用。
     * @param path 要取消填充的路径；省略时处理全部已填充路径
     */
    depopulate(
      path?:
        DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
    ): MongooseDocument<Raw, Schemas>;
    /**
     * 断言路径已经填充，否则抛错。
     * @param path 必须已经填充的路径
     * @param values 断言失败时附带的信息
     */
    $assertPopulated(
      path:
        DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
      values?: object,
    ): MongooseDocument<Raw, Schemas>;
    /**
     * 校验文档。可限定路径，或传入校验选项。
     * @param pathsToValidate 要校验的路径；省略时校验整份文档
     * @param options 校验选项，可跳过路径或开关中间件
     */
    validate(
      pathsToValidate?:
        DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
      options?: DocumentValidateOptions<Raw>,
    ): Promise<void>;
    /**
     * 校验文档。可限定路径，或传入校验选项。
     * @param options 校验选项，可跳过路径或开关中间件
     */
    validate(options: DocumentValidateOptions<Raw>): Promise<void>;
    /**
     * 校验文档，与 `validate` 相同。
     * @param pathsToValidate 要校验的路径；省略时校验整份文档
     * @param options 校验选项，可跳过路径或开关中间件
     */
    $validate(
      pathsToValidate?:
        DocumentPath<QueryDocument<Raw>> | readonly DocumentPath<QueryDocument<Raw>>[],
      options?: DocumentValidateOptions<Raw>,
    ): Promise<void>;
    /**
     * 校验文档，与 `validate` 相同。
     * @param options 校验选项，可跳过路径或开关中间件
     */
    $validate(options: DocumentValidateOptions<Raw>): Promise<void>;
  };
