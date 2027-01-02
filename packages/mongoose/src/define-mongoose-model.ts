import type { NonReadonly } from '@aomex/internal-tools';
import {
  type IndexDirection,
  type IndexOptions,
  type SchemaOptions,
  type SchemaDefinition,
  Schema,
  model,
} from 'mongoose';
import { isField, isFieldTable, normalizeFieldTable, type AnyField } from './field/field';
import type {
  FieldTable,
  FieldToken,
  InferFieldOutputTable,
  NormalizeFieldTable,
} from './field/types';
import type { LeanizeOutput, TimestampSetting } from './type-d';
import { fieldToSchema } from './libs/field-to-schema';
import { MongooseSchema } from './schema';
import type { MongooseDocument, MongooseModel } from './query';
import type { QueryDocument } from './query/paths';
import type { HasDefaultSortOption, HasSchemaLeanOption } from './query/model';
import type { CheckSort, IsEmptySort } from './query/projection';
import { i18n } from './i18n';

/** 阻止约束反向改写入参推断，避免字段被收成宽类型。 */
type NoInfer<T> = [T][T extends unknown ? 0 : never];

/** mongoose 把 `null` / `undefined` / `false` / `''` 的 `defaultSort` 视为未设置；空对象和空数组会在创建 Schema 时抛错。 */
type CheckDefaultSort<Doc, Spec> = [Spec] extends [undefined | null | false | '']
  ? unknown
  : IsEmptySort<Spec> extends true
    ? never
    : Spec & CheckSort<Doc, Spec>;

type CheckedToken<T> = T extends AnyField
  ? T
  : T extends FieldTable
    ? { [K in keyof T]: CheckedToken<T[K]> }
    : never;

type CheckedSchemas<Schema> = Schema & {
  [K in keyof Schema]: NoInfer<Schema[K]> extends FieldToken
    ? CheckedToken<NoInfer<Schema[K]>>
    : never;
};

/**
 * 定义 mongoose 模型。审查和后续改动都按下面三条边界执行，不要把三层职责混在一起。
 *
 * 1. 生成 mongoose Schema，只做类型转换和 mongoose 原生能表达的结构。
 *    映射类型、必填、默认值、嵌套结构。String / Number / Date 可带上 mongoose 自带的
 *    enum / min / max / minlength / maxlength / match。Int32 / BigInt / Decimal128
 *    没有这些方法，枚举不在 Schema 上补 `validate`。`literal(true)` /
 *    `literal(false)` 只落到 Boolean，`literal(null)` 只落到 Mixed。
 *    `anyOf` 落到 Union，`tuple` 落到 Array；Union 的 cast、校验和缺省都跟 mongoose 原样。
 *    带字段表且开启 `additional` 的对象用嵌套 Schema 并关闭 strict，动态键可以落库。
 *    `minimize` 固定为 `false`，空对象按原样落库。
 *
 * 2. 外界请求数据由路由层 `mongooseInput` 拦住。
 *    字段上声明的格式、枚举、长度、范围、tuple 位置与长度、组合器、additional 动态值都在这一层检查。
 *    Int32 / BigInt / Decimal128 的 MongoDB 原生范围也在这一层检查。
 *
 * 3. 读和写相关的公共类型提示必须尽量完整，目标是 100%。
 *    `ModelInput` / `ModelOutput`、查询、写入、更新都按字段表推导。
 *
 * 字段必须用 `field.*` 或嵌套裸对象声明，且每个字段都要有形状。
 *
 * `versionKey` 固定为 `false`，文档不再带 `__v`。
 * `_id` 固定开启；自定义主键在字段表声明 `_id`。
 * `minimize` 固定为 `false`。
 *
 * @param collectionName 集合名
 * @param opts 字段表、索引与 Schema 选项
 */
export const defineMongooseModel = <
  const Schema extends Record<string, unknown>,
  const Time extends SchemaOptions['timestamps'],
  const DefaultSort extends SchemaOptions['defaultSort'] = undefined,
  const LeanOpt extends SchemaOptions['lean'] = undefined,
  Normalized extends Record<string, AnyField> = NormalizeFieldTable<Schema>,
  Output = NonReadonly<InferFieldOutputTable<Normalized>> & TimestampSetting<Time>,
>(
  collectionName: string,
  opts: {
    /** 字段表。必须用 `field.*` 或嵌套裸对象声明。 */
    readonly schemas: CheckedSchemas<Schema>;
    /** 普通索引。 */
    readonly indexes?: ({
      /** 索引字段与方向。 */
      fields: { [K in keyof Schema]?: IndexDirection };
    } & IndexOptions)[];
    /** 是否写入 timestamps，或自定义字段名。 */
    readonly timestamps?: Time;
    /** 默认排序。只接受当前模型路径，且不能是空对象或空数组。 */
    readonly defaultSort?: DefaultSort &
      CheckDefaultSort<QueryDocument<Output>, DefaultSort>;
    /** 默认是否 lean。开启后查询默认返回普通对象。 */
    readonly lean?: LeanOpt;
  } & Omit<
    SchemaOptions,
    'timestamps' | 'versionKey' | '_id' | 'minimize' | 'defaultSort' | 'lean'
  >,
): MongooseModel<
  Output,
  Normalized,
  MongooseDocument<Output, Normalized>,
  QueryDocument<LeanizeOutput<Output, Normalized>>,
  Normalized,
  HasDefaultSortOption<{ defaultSort: DefaultSort }>,
  HasSchemaLeanOption<{ lean: LeanOpt }>,
  Time
> => {
  const { schemas: rawSchemas, indexes, ...schemaOptions } = opts;
  assertFieldTable(rawSchemas);
  const schemas = normalizeFieldTable(rawSchemas as Record<string, FieldToken>);

  const definition: SchemaDefinition = {};
  Object.entries(schemas).forEach(([key, item]) => {
    definition[key] = fieldToSchema(item) as SchemaDefinition[string];
  });
  const schema = new Schema(definition, {
    collection: collectionName,
    ...schemaOptions,
    versionKey: false,
    _id: true,
    minimize: false,
  });

  indexes?.forEach(({ fields, ...indexRest }) => {
    schema.index(
      // @ts-expect-error
      fields,
      indexRest,
    );
  });

  const rawModel = model(collectionName, schema);
  Object.assign(rawModel, { raw: rawModel });
  MongooseSchema.remember(rawModel, schemas, opts.timestamps);
  return rawModel as never;
};

const assertFieldTable = (table: Record<string, unknown>) => {
  for (const value of Object.values(table)) {
    if (isField(value)) {
      continue;
    }
    if (isFieldTable(value)) {
      assertFieldTable(value);
      continue;
    }
    throw new Error(i18n.t('mongoose.unsupported_field', { field: typeof value }));
  }
};
