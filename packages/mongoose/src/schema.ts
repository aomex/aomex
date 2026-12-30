import { schema, type Validator, type ValidatorSchema } from '@aomex/common';
import type { SchemaOptions } from 'mongoose';
import { i18n } from './i18n';
import { MongooseField, type AnyField } from './field/field';
import { fieldToInputValidator, fieldToOutputValidator } from './libs/field-to-validator';
import type { MongooseInputSchema, MongooseOutputSchema } from './schema-types';
import type { mongooseModelBrand, MongooseModelBrand } from './query/model';

type AnyModel = {
  readonly [mongooseModelBrand]: MongooseModelBrand<
    any,
    Record<string, AnyField>,
    any,
    any,
    Record<string, unknown>
  >;
};

type StoredModel = {
  fields: Record<string, MongooseField>;
  timestamps: SchemaOptions['timestamps'];
  input?: ValidatorSchema<Record<string, Validator>>;
  output?: ValidatorSchema<Record<string, Validator>>;
};

/**
 * 按模型生成写入校验 schema，给路由层拦住互联网传入的数据。
 *
 * 只能传入 `defineMongooseModel` 创建的模型。
 * 可空、可选、带默认值的键都可以省略；校验结果不会填入数据库默认值。
 * 字段上的格式、枚举、长度、tuple 位置与长度、组合器、additional 动态值都在这里检查。
 * Int32 / BigInt / Decimal128 还会按 MongoDB 原生范围检查。
 */
export function mongooseInput<M extends AnyModel>(model: M): MongooseInputSchema<M> {
  return MongooseSchema.input(model);
}

/**
 * 按模型生成路由响应校验 schema。
 *
 * 只能传入 `defineMongooseModel` 创建的模型。
 * 形态与 `toMongooseOutput` 一致：`_id` 暴露为 `id`；对象上已有 `id` 时保留 `_id`。
 * `ObjectId` / `Decimal128` / `UUID` / `bigint` 为字符串；`Buffer` 为 Base64 字符串；`Map` 收成普通对象。
 */
export function mongooseOutput<M extends AnyModel>(model: M): MongooseOutputSchema<M> {
  return MongooseSchema.output(model);
}

export class MongooseSchema {
  private static readonly stored = new WeakMap<object, StoredModel>();

  static remember(
    model: object,
    fields: Record<string, MongooseField>,
    timestamps: SchemaOptions['timestamps'],
  ): void {
    MongooseSchema.stored.set(model, { fields, timestamps });
  }

  /** 读取模型字段表；不是本包创建的模型时返回 `undefined`。 */
  static fieldsOf(model: object): Record<string, AnyField> | undefined {
    return MongooseSchema.stored.get(model)?.fields;
  }

  static input<M extends AnyModel>(model: M): MongooseInputSchema<M> {
    const stored = MongooseSchema.read(model);
    stored.input ??= schema(MongooseSchema.inputFields(stored.fields)).asName(
      `${MongooseSchema.modelName(model)}Input`,
    );
    return stored.input as unknown as MongooseInputSchema<M>;
  }

  static output<M extends AnyModel>(model: M): MongooseOutputSchema<M> {
    const stored = MongooseSchema.read(model);
    stored.output ??= schema(MongooseSchema.outputFields(stored)).asName(
      `${MongooseSchema.modelName(model)}Output`,
    );
    return stored.output as unknown as MongooseOutputSchema<M>;
  }

  protected static read(model: object): StoredModel {
    const stored = MongooseSchema.stored.get(model);
    if (!stored) {
      throw new Error(i18n.t('invalid_model'));
    }
    return stored;
  }

  protected static modelName(model: object): string {
    if ('modelName' in model && typeof model.modelName === 'string' && model.modelName) {
      return model.modelName;
    }
    return 'Model';
  }

  protected static inputFields(
    fields: Record<string, MongooseField>,
  ): Record<string, Validator> {
    const next: Record<string, Validator> = {};
    for (const [key, item] of Object.entries(fields)) {
      next[key] = fieldToInputValidator(item);
    }
    return next;
  }

  protected static outputFields(stored: StoredModel): Record<string, Validator> {
    const next: Record<string, Validator> = {};
    for (const [key, item] of Object.entries(stored.fields)) {
      next[key] = fieldToOutputValidator(item);
    }
    MongooseSchema.remapRouteIdFields(next);
    MongooseSchema.assignMissing(next, MongooseSchema.timestampFields(stored.timestamps));
    return next;
  }

  protected static assignMissing(
    target: Record<string, Validator>,
    extra: Record<string, Validator>,
  ): void {
    for (const [key, validator] of Object.entries(extra)) {
      if (!(key in target)) {
        target[key] = validator;
      }
    }
  }

  /**
   * 路由读出把 `_id` 收成 `id`。对象上已有业务 `id` 时保留 `_id`。
   * 顶层文档缺少主键时补上 `id`。
   */
  protected static remapRouteIdFields(fields: Record<string, Validator>): void {
    if ('id' in fields) {
      if (!('_id' in fields)) {
        fields['_id'] = ruleString();
      }
      return;
    }
    if ('_id' in fields) {
      fields['id'] = fields['_id']!;
      delete fields['_id'];
      return;
    }
    fields['id'] = ruleString();
  }

  protected static timestampFields(
    timestamps: SchemaOptions['timestamps'],
  ): Record<string, Validator> {
    if (timestamps === undefined || timestamps === false) return {};
    if (timestamps === true) {
      return {
        createdAt: dateValidator(),
        updatedAt: dateValidator(),
      };
    }
    const fields: Record<string, Validator> = {};
    const created = timestamps.createdAt;
    const updated = timestamps.updatedAt;
    if (created !== false) {
      fields[typeof created === 'string' ? created : 'createdAt'] = dateValidator();
    }
    if (updated !== false) {
      fields[typeof updated === 'string' ? updated : 'updatedAt'] = dateValidator();
    }
    return fields;
  }
}

const ruleString = (): Validator => fieldToOutputValidator(new FieldString());
const dateValidator = (): Validator => fieldToOutputValidator(new FieldDate());

class FieldString extends MongooseField<string> {
  declare readonly kind: 'string';

  constructor() {
    super('string');
  }
}

class FieldDate extends MongooseField<Date> {
  declare readonly kind: 'date';

  constructor() {
    super('date');
  }
}
