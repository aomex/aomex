import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator } from '../base';

export declare namespace BigIntValidator {
  export interface Options<T = false> extends Validator.Options<T> {
    min?: bigint;
    minInclusive?: boolean;
    max?: bigint;
    maxInclusive?: boolean;
  }
}

export class BigIntValidator<T = bigint> extends Validator<T> {
  declare protected config: BigIntValidator.Options<T>;

  /**
   * 开启严格模式后：
   * - string或者number不再转换为大整数
   */
  declare public strict: (is?: boolean) => this;
  declare public optional: () => BigIntValidator<T | Validator.TOptional>;
  declare public required: () => BigIntValidator<Exclude<T, Validator.TOptional>>;
  declare public nullable: () => BigIntValidator<T | null>;
  declare public default: (value: bigint) => BigIntValidator<T | Validator.TDefault>;

  public min(min: bigint, inclusive: boolean = true): this {
    const validator = this.copy();
    validator.config.min = min;
    validator.config.minInclusive = inclusive;
    return validator as this;
  }

  public max(max: bigint, inclusive: boolean = true): this {
    const validator = this.copy();
    validator.config.max = max;
    validator.config.maxInclusive = inclusive;
    return validator as this;
  }

  protected validateValue(
    value: bigint,
    _key: string,
    label: string,
  ): ValidateResult.Any<bigint> {
    const {
      strict,
      min = -Infinity,
      max = Infinity,
      minInclusive,
      maxInclusive,
    } = this.config;
    const type = typeof value;
    let num: bigint | undefined;

    if (type !== 'bigint') {
      if (!strict) {
        num = this.parseBigInt(value);
      }

      if (num === undefined) {
        return ValidateResult.deny(i18n.t('validator.number.must_be_bigint', { label }));
      }
    } else {
      num = value;
    }

    if (
      (minInclusive ? num < min : num <= min) ||
      (maxInclusive ? num > max : num >= max)
    ) {
      return ValidateResult.deny(i18n.t('validator.number.not_in_range', { label }));
    }

    return ValidateResult.accept(num);
  }

  declare protected copy: () => BigIntValidator<T>;

  /**
   * 非严格模式下把 `number`、十进制字符串，以及带 `n` 后缀的十进制字符串收成 `bigint`。
   * 无法转换时返回 `undefined`。
   */
  protected parseBigInt(value: unknown): bigint | undefined {
    if (typeof value === 'number') {
      try {
        return BigInt(value);
      } catch {
        return undefined;
      }
    }
    if (typeof value !== 'string') return undefined;
    if (!/^-?(?:0|[1-9]\d*)n?$/.test(value)) return undefined;
    const raw = value.endsWith('n') ? value.slice(0, -1) : value;
    return BigInt(raw);
  }

  protected override toDocument(): OpenAPI.SchemaObject {
    const defaultValue = this.getDefaultValue<bigint>(this.config.defaultValue);
    return {
      type: 'string',
      pattern: '^-?(?:0|[1-9]\\d*)$',
      example: '922337203685475807',
      default: defaultValue === void 0 ? void 0 : `${defaultValue}`,
    };
  }
}
