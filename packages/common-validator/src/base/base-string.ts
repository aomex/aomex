import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult } from './validate-result';
import { Validator } from './validator';

export declare namespace BaseStringValidator {
  export interface Options<T> extends Validator.Options<T> {
    trim?: boolean;
    pattern?: RegExp;
    lengthRange?: LengthRange;
  }

  export interface LengthRange {
    min?: number;
    max?: number;
  }
}

export abstract class BaseStringValidator<T = string> extends Validator<T> {
  declare protected config: BaseStringValidator.Options<T>;

  /**
   * 删除两边空格后再进行验证
   */
  public trim(is: boolean = true): this {
    const validator = this.copy();
    validator.config.trim = is;
    return validator as this;
  }

  public length(exactLength: number): this;
  public length(range: BaseStringValidator.LengthRange): this;
  public length(data: number | BaseStringValidator.LengthRange) {
    const validator = this.copy();
    validator.config.lengthRange =
      typeof data === 'number' ? { min: data, max: data } : data;
    return validator;
  }

  public match(pattern: RegExp): this {
    const validator = this.copy();
    validator.config.pattern = pattern;
    return validator as this;
  }

  protected override isEmpty(value: any): boolean {
    // 非严格模式：`''` 以及 trim 后变空的空白都算缺省。
    // 严格模式下这些都是已给出的字符串，交给基类判断 `undefined` / `null`。
    if (
      !this.config.strict &&
      typeof value === 'string' &&
      this.getTrimValue(value) === ''
    ) {
      return true;
    }
    return super.isEmpty(value);
  }

  protected getTrimValue(value: string) {
    return this.config.trim ? value.trim() : value;
  }

  protected override validateValue(
    value: any,
    key: string,
    label: string,
  ): ValidateResult.Any<any> | Promise<ValidateResult.Any<any>> {
    const { pattern, lengthRange } = this.config;
    if (typeof value !== 'string') {
      return ValidateResult.deny(i18n.t('validator.string.must_be_string', { label }));
    }

    value = this.getTrimValue(value);

    if (lengthRange) {
      const { min = 0, max = Infinity } = lengthRange;
      const length = value.length;
      if (length < min || length > max) {
        return ValidateResult.deny(
          i18n.t('validator.string.length_not_in_range', { label }),
        );
      }
    }

    if (pattern && !pattern.test(value)) {
      return ValidateResult.deny(i18n.t('validator.string.not_match_pattern', { label }));
    }

    return this.validateString(value, key, label);
  }

  protected abstract validateString(
    value: string,
    key: string,
    label: string,
  ): ValidateResult.Any<any> | Promise<ValidateResult.Any<any>>;

  declare protected copy: () => BaseStringValidator<T>;

  protected override toDocument(): OpenAPI.SchemaObject {
    const { lengthRange = {}, pattern } = this.config;
    return {
      type: 'string',
      // FIXME: openapi没地方放`pattern.flags`
      pattern: pattern ? pattern.source : undefined,
      minLength: lengthRange.min,
      maxLength: lengthRange.max,
    };
  }
}
