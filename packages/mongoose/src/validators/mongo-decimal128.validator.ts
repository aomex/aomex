import {
  Decimal,
  Validator,
  type TransformedValidator,
  ValidateResult,
  OpenAPI,
  Rule,
} from '@aomex/common';
import { i18n } from '../i18n';
import { mongo } from 'mongoose';

export declare namespace MongoDecimal128Validator {
  export interface Options<T = false> extends Validator.Options<T> {
    min?: mongo.Decimal128;
    minInclusive?: boolean;
    max?: mongo.Decimal128;
    maxInclusive?: boolean;
  }
}

export class MongoDecimal128Validator<T = mongo.Decimal128> extends Validator<T> {
  declare protected config: MongoDecimal128Validator.Options<T>;

  declare public docs: (
    docs: Validator.PartialOpenAPISchema,
    mode?: Validator.DocumentMergeMode,
  ) => this;
  declare public optional: () => MongoDecimal128Validator<T | Validator.TOptional>;
  declare public required: () => MongoDecimal128Validator<
    Exclude<T, Validator.TOptional>
  >;
  declare public nullable: () => MongoDecimal128Validator<T | null>;
  declare public transform: <T1>(
    fn: Validator.TransformFn<T, T1>,
  ) => TransformedValidator<T1>;
  declare public refine: (
    check: Validator.RefineCheck<T>,
    message?: Validator.RefineMessage<T>,
  ) => MongoDecimal128Validator<T>;

  override default(
    value: number | string | mongo.Decimal128,
  ): MongoDecimal128Validator<T | Validator.TDefault> {
    const validator = super.default(this['toDecimal128'](value));
    return validator as MongoDecimal128Validator<T | Validator.TDefault>;
  }

  /**
   * 最小范围限制
   * @param min 最小值
   * @param inclusive 是否包含最小值，默认值：`true`
   */
  public min(min: number | string | mongo.Decimal128, inclusive: boolean = true): this {
    const validator = this.copy();
    validator.config.min = this['toDecimal128'](min);
    validator.config.minInclusive = inclusive;
    return validator as this;
  }

  /**
   * 最大范围限制
   * @param max 最大值
   * @param inclusive 是否包含最大值，默认值：`true`
   */
  public max(max: number | string | mongo.Decimal128, inclusive: boolean = true): this {
    const validator = this.copy();
    validator.config.max = this['toDecimal128'](max);
    validator.config.maxInclusive = inclusive;
    return validator as this;
  }

  protected validateValue(
    value: any,
    _key: string,
    label: string,
  ): ValidateResult.Any<mongo.Decimal128> {
    let decimal: mongo.Decimal128 | undefined;

    if (value instanceof mongo.Decimal128) {
      decimal = value;
    } else if (typeof value === 'string') {
      try {
        decimal = mongo.Decimal128.fromString(value);
      } catch {
        return ValidateResult.deny(i18n.t('mongoose.decimal_not_decimal128', { label }));
      }
    }

    if (!decimal) {
      return ValidateResult.deny(
        i18n.t('validator.decimal128.must_be_decimal128', { label }),
      );
    }

    const { min, max, minInclusive, maxInclusive } = this.config;
    if (min !== undefined || max !== undefined) {
      const current = new Decimal(decimal.toString());
      if (min !== undefined) {
        const cmp = current.comparedTo(min.toString());
        if (minInclusive === false ? cmp <= 0 : cmp < 0) {
          return ValidateResult.deny(
            i18n.t('validator.decimal128.not_in_range', { label }),
          );
        }
      }
      if (max !== undefined) {
        const cmp = current.comparedTo(max.toString());
        if (maxInclusive === false ? cmp >= 0 : cmp > 0) {
          return ValidateResult.deny(
            i18n.t('validator.decimal128.not_in_range', { label }),
          );
        }
      }
    }

    return ValidateResult.accept(decimal);
  }

  declare protected copy: () => MongoDecimal128Validator<T>;

  /** 把默认值或范围边界收成 `Decimal128`。 */
  protected toDecimal128(value: number | string | mongo.Decimal128): mongo.Decimal128 {
    return value instanceof mongo.Decimal128
      ? value
      : mongo.Decimal128.fromString(value.toString());
  }

  protected override toDocument(): OpenAPI.SchemaObject {
    const { min, max, minInclusive, maxInclusive } = this.config;
    const defaultValue: mongo.Decimal128 | undefined = this.getDefaultValue(
      this.config.defaultValue,
    );
    return {
      type: 'string',
      example: '123.45',
      default: defaultValue && defaultValue.toString(),
      minimum:
        minInclusive === false
          ? undefined
          : min === void 0
            ? void 0
            : Number(min.toString()),
      maximum:
        maxInclusive === false
          ? undefined
          : max === void 0
            ? void 0
            : Number(max.toString()),
      exclusiveMinimum:
        minInclusive === false && min !== undefined ? Number(min.toString()) : undefined,
      exclusiveMaximum:
        maxInclusive === false && max !== undefined ? Number(max.toString()) : undefined,
    };
  }
}

declare module '@aomex/common' {
  export interface Rule {
    mongoDecimal128(): MongoDecimal128Validator;
  }
}

Rule.register('mongoDecimal128', MongoDecimal128Validator);
