import { Validator, ValidateResult, OpenAPI, Rule } from '@aomex/common';
import { i18n } from '../i18n';
import { mongo } from 'mongoose';

export class MongoObjectIdValidator<T = mongo.ObjectId> extends Validator<T> {
  declare protected config: Validator.Options<T>;

  declare public optional: () => MongoObjectIdValidator<T | Validator.TOptional>;
  declare public required: () => MongoObjectIdValidator<Exclude<T, Validator.TOptional>>;
  declare public nullable: () => MongoObjectIdValidator<T | null>;

  /**
   * 开启严格模式后：
   * - 只接受 `ObjectId` 实例，不再从 hex 字符串还原
   */
  declare public strict: (is?: boolean) => this;

  override default(
    value: string | mongo.ObjectId,
  ): MongoObjectIdValidator<T | Validator.TDefault> {
    const validator = super.default(
      typeof value === 'string'
        ? mongo.ObjectId.createFromHexString(value.toString())
        : value,
    );
    return validator as MongoObjectIdValidator<T | Validator.TDefault>;
  }

  protected validateValue(
    value: any,
    _key: string,
    label: string,
  ): ValidateResult.Any<mongo.ObjectId> {
    if (value instanceof mongo.ObjectId) {
      return ValidateResult.accept(value);
    }
    if (this.config.strict) {
      return ValidateResult.deny(
        i18n.t('validator.objectId.must_be_objectId', { label }),
      );
    }

    try {
      return ValidateResult.accept(mongo.ObjectId.createFromHexString(String(value)));
    } catch {
      return ValidateResult.deny(
        i18n.t('validator.objectId.must_be_objectId', { label }),
      );
    }
  }

  declare protected copy: () => MongoObjectIdValidator<T>;

  protected override toDocument(): OpenAPI.SchemaObject {
    const defaultValue: mongo.ObjectId | undefined = this.getDefaultValue(
      this.config.defaultValue,
    );
    return {
      type: 'string',
      default: defaultValue && defaultValue.toHexString(),
    };
  }
}

declare module '@aomex/common' {
  export interface Rule {
    mongoObjectId(): MongoObjectIdValidator;
  }
}

Rule.register('mongoObjectId', MongoObjectIdValidator);
