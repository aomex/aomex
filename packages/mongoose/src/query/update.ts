import type { Buffer } from 'node:buffer';
import type { mongo } from 'mongoose';
import type {
  ArrayElement,
  ArrayPath,
  DocumentPath,
  PathValue,
  UpdatePath,
  DeepReadonlyArray,
} from './paths';
import type { MongooseExpr, MongoosePullCondition } from './filter';
import type { MongooseProjection } from './projection';

/**
 * mongoose@9.13.6 的更新类型是 `UpdateQuery<T> = AnyKeys<T> & _UpdateQuery<T> & AnyObject`。
 *
 * 当时的实际表现：
 * - `$set` 能提示已知字段名，但 `AnyObject` 让未知键仍然通过
 * - `findByIdAndUpdate` 的 id 是 `any`
 * - 更新管道是 `UpdateWithAggregationPipeline`，各阶段值都是 `any`
 *
 * 本包的 `MongooseUpdate` 只接受当前模型路径。未知键、类型不匹配会报错。
 * 若后续官方去掉 `AnyObject` 并收紧路径，以官方类型为准。
 */

type UpdateValue<T> = T | (null extends T ? null : never);

type CastWriteRest<T extends readonly unknown[]> = T extends readonly []
  ? []
  : T extends readonly [infer Head, ...infer Tail]
    ? [CastWrite<Head>, ...CastWriteRest<Tail>]
    : T extends readonly (infer Item)[]
      ? CastWrite<Item>[]
      : [];

/** 点路径按读出类型补上 mongoose 能 cast 的写入形状，避免对 `Write` 做 `PathValue` 撑爆联合。 */
type CastWrite<T> = T extends null | undefined
  ? T
  : NonNullable<T> extends mongo.ObjectId
    ? mongo.ObjectId | string | Extract<T, null>
    : NonNullable<T> extends mongo.Decimal128
      ? mongo.Decimal128 | string | number | Extract<T, null>
      : NonNullable<T> extends Date
        ? Date | string | number | Extract<T, null>
        : NonNullable<T> extends Buffer | mongo.Binary
          ? Buffer | mongo.Binary | string | Extract<T, null>
          : NonNullable<T> extends mongo.UUID
            ? mongo.UUID | string | Extract<T, null>
            : NonNullable<T> extends ReadonlyMap<string, infer Value>
              ? | Map<string, CastWrite<Value>>
                | { [key: string]: CastWrite<Value> }
                | Extract<T, null>
              : T extends readonly [unknown, ...unknown[]]
                ? CastWriteRest<T> | DeepReadonlyArray<CastWriteRest<T>>
                : T extends readonly (infer Item)[]
                  ? CastWrite<Item>[] | DeepReadonlyArray<CastWrite<Item>[]>
                  : T extends object
                    ? { [K in keyof T]: CastWrite<T[K]> }
                    : T;

/** 顶层字段走写入形状；点路径按读出类型补 cast 写法。 */
type SetValue<Doc, Write, P extends UpdatePath<Doc>> = P extends keyof Write
  ? Write[P]
  : CastWrite<PathValue<Doc, P>>;

type ShowFields<T> = { [K in keyof T]: T[K] } & {};

type SetFields<Doc, Write> = ShowFields<{
  [P in UpdatePath<Doc>]?:
    SetValue<Doc, Write, P> | (null extends SetValue<Doc, Write, P> ? null : never);
}>;

type UnsetFields<Doc> = ShowFields<{
  [P in UpdatePath<Doc>]?: 1 | true | '';
}>;

type NumericIncValue<T> =
  NonNullable<T> extends bigint
    ? number | bigint
    : NonNullable<T> extends mongo.Decimal128
      ? number | string | mongo.Decimal128
      : number;

type UpdateNumericPath<Doc> = {
  [P in UpdatePath<Doc>]: NonNullable<PathValue<Doc, P>> extends
    number | bigint | mongo.Decimal128
    ? P
    : never;
}[UpdatePath<Doc>];

type UpdateDatePath<Doc> = {
  [P in UpdatePath<Doc>]: NonNullable<PathValue<Doc, P>> extends Date ? P : never;
}[UpdatePath<Doc>];

type NumericFields<Doc> = ShowFields<{
  [P in UpdateNumericPath<Doc>]?: NumericIncValue<PathValue<Doc, P>>;
}>;

type DateFields<Doc> = ShowFields<{
  [P in UpdateDatePath<Doc>]?:
    | true
    | {
        /** 写成 Date 或 Timestamp。 */
        $type: 'date' | 'timestamp';
      };
}>;

type ComparablePath<Doc> = {
  [P in UpdatePath<Doc>]: NonNullable<PathValue<Doc, P>> extends
    number | bigint | string | Date | mongo.Decimal128 | mongo.ObjectId
    ? P
    : never;
}[UpdatePath<Doc>];

type ComparableFields<Doc, Write> = ShowFields<{
  [P in ComparablePath<Doc>]?: UpdateValue<SetValue<Doc, Write, P>>;
}>;

/** 顶层数组按写入元素赋值；点路径仍按读出元素，避免 additional 索引把声明字段放宽。 */
type ArrayWriteElement<Doc, Write, Path extends ArrayPath<Doc>> = Path extends keyof Write
  ? NonNullable<Write[Path]> extends readonly (infer Item)[]
    ? Item
    : ArrayElement<Doc, Path>
  : ArrayElement<Doc, Path>;

type ArrayPushValue<Doc, Write, Path extends ArrayPath<Doc>> =
  | ArrayWriteElement<Doc, Write, Path>
  | {
      /** 一次写入多个元素。 */
      $each: readonly ArrayWriteElement<Doc, Write, Path>[];
      /** 插入位置。 */
      $position?: number;
      /** 写入后截取数组。 */
      $slice?: number;
      /** 写入后排序。 */
      $sort?: 1 | -1 | Record<string, 1 | -1>;
    };

type ArrayUpdate<Doc, Write> = {
  [P in ArrayPath<Doc>]?: ArrayPushValue<Doc, Write, P>;
};

type ArrayPull<Doc, Write> = {
  [P in ArrayPath<Doc>]?:
    | ArrayWriteElement<Doc, Write, P>
    | MongoosePullCondition<ArrayWriteElement<Doc, Write, P>>;
};

type ArrayPullAll<Doc, Write> = {
  [P in ArrayPath<Doc>]?: readonly ArrayWriteElement<Doc, Write, P>[];
};

type ArrayPop<Doc> = {
  [P in ArrayPath<Doc>]?: 1 | -1;
};

type BitFields<Doc> = {
  [P in UpdateNumericPath<Doc>]?: {
    /** 按位与。 */
    and?: number;
    /** 按位或。 */
    or?: number;
    /** 按位异或。 */
    xor?: number;
  };
};

/** 更新算子。至少使用其中一个。 */
export type UpdateOperators<Doc, Write> = ShowFields<{
  /** 设置字段值。 */
  $set?: SetFields<Doc, Write>;
  /** 仅在 upsert 插入时设置字段。 */
  $setOnInsert?: SetFields<Doc, Write>;
  /** 删除字段。 */
  $unset?: UnsetFields<Doc>;
  /** 数值加减。 */
  $inc?: NumericFields<Doc>;
  /** 数值相乘。 */
  $mul?: NumericFields<Doc>;
  /** 仅当新值更小时更新。 */
  $min?: ComparableFields<Doc, Write>;
  /** 仅当新值更大时更新。 */
  $max?: ComparableFields<Doc, Write>;
  /** 写成当前时间。 */
  $currentDate?: DateFields<Doc>;
  /** 重命名字段。 */
  $rename?: Partial<Record<UpdatePath<Doc>, UpdatePath<Doc>>>;
  /** 向数组追加元素。 */
  $push?: ArrayUpdate<Doc, Write>;
  /** 向数组追加不重复元素。 */
  $addToSet?: {
    [P in ArrayPath<Doc>]?:
      | ArrayWriteElement<Doc, Write, P>
      | {
          /** 一次写入多个不重复元素。 */
          $each: readonly ArrayWriteElement<Doc, Write, P>[];
        };
  };
  /** 从数组删除匹配元素。 */
  $pull?: ArrayPull<Doc, Write>;
  /** 从数组删除给定的全部元素。 */
  $pullAll?: ArrayPullAll<Doc, Write>;
  /** 删除数组首项或末项。`1` 删末项，`-1` 删首项。 */
  $pop?: ArrayPop<Doc>;
  /** 按位更新。 */
  $bit?: BitFields<Doc>;
}>;

type RequireAtLeastOne<T> = {
  [K in keyof T]-?: Required<Pick<T, K>> & Partial<Omit<T, K>>;
}[keyof T];

/**
 * 严格更新文档。
 * 至少包含一个更新算子；普通字段赋值请走 `$set`。
 * `Write` 默认等于 `Doc`；模型写入入口会传入 create 形状，让 additional 动态键可以合法赋值。
 */
export type MongooseUpdate<Doc, Write = Doc> =
  | RequireAtLeastOne<UpdateOperators<Doc, Write>>
  | readonly [
      MongoosePipelineUpdateStage<Doc, Write>,
      ...MongoosePipelineUpdateStage<Doc, Write>[],
    ];

/** pipeline 更新里的 `$set` / `$addFields` 是聚合阶段，值可以是写入字面量或聚合表达式。 */
type PipelineAssignFields<Doc, Write> = {
  [P in UpdatePath<Doc>]?: UpdateValue<SetValue<Doc, Write, P>> | MongooseExpr<Doc>;
};

/**
 * pipeline 更新的 `$project` 走聚合投影：包含/排除标记，以及表达式。
 * 查询投影本身不接受 `'neo'` 这种字面量，但更新管道里的 `$project` 可以。
 */
type PipelineProjectFields<Doc> = {
  [P in keyof MongooseProjection<Doc>]?: MongooseProjection<Doc>[P] | MongooseExpr<Doc>;
};

/** `$replaceRoot` / `$replaceWith` 的字段替换必须写成 `'$path'`，裸路径会被当成字符串常量。 */
type PipelineReplaceValue<Doc, Write> =
  `$${DocumentPath<Doc>}` | SetFields<Doc, Write> | (MongooseExpr<Doc> & object);

type MongoosePipelineUpdateStage<Doc, Write> =
  /** 设置字段，值可以是写入字面量或聚合表达式。 */
  | { $set: PipelineAssignFields<Doc, Write> }
  /** 删除字段。 */
  | { $unset: UpdatePath<Doc> | UpdatePath<Doc>[] }
  /** 追加或覆盖字段。 */
  | { $addFields: PipelineAssignFields<Doc, Write> }
  /** 投影字段。 */
  | { $project: PipelineProjectFields<Doc> }
  /** 替换根文档。 */
  | {
      $replaceRoot: {
        /** 新的根文档。 */
        newRoot: PipelineReplaceValue<Doc, Write>;
      };
    }
  /** 用指定文档替换当前文档。 */
  | { $replaceWith: PipelineReplaceValue<Doc, Write> };

/** 替换整份文档时使用的写入形状。`_id` 可省略。 */
export type MongooseReplacement<Doc, Write = Doc> = Omit<Write, '_id'> & {
  /** 文档 `_id`。省略时沿用原文档。 */
  _id?: Write extends { _id: infer Id } ? Id : Doc extends { _id: infer Id } ? Id : never;
};

/** `$set` / `Query.set` 的路径赋值类型。 */
export type MongooseSetValue<Doc, Write, P extends UpdatePath<Doc>> = SetValue<
  Doc,
  Write,
  P
>;

/** `$set` 字段表，供 `Query.set` 与写入检查复用。 */
export type MongooseSetFields<Doc, Write = Doc> = SetFields<Doc, Write>;

/** 更新算子表，供写入检查复用。 */
export type MongooseUpdateOperators<Doc, Write = Doc> = UpdateOperators<Doc, Write>;

/** pipeline 更新阶段，供写入检查复用。 */
export type MongoosePipelineUpdate<Doc, Write = Doc> = MongoosePipelineUpdateStage<
  Doc,
  Write
>;
