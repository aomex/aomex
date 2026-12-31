import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, BaseStringValidator, Validator } from '../base';

export declare namespace StringValidator {
  export interface Options<T> extends BaseStringValidator.Options<T> {
    allowEmpty?: boolean;
  }
}

export class StringValidator<T = string> extends BaseStringValidator<T> {
  declare protected config: StringValidator.Options<T>;

  declare public optional: () => StringValidator<T | Validator.TOptional>;
  declare public required: () => StringValidator<Exclude<T, Validator.TOptional>>;
  declare public nullable: () => StringValidator<T | null>;
  declare public default: (
    string: Validator.ParameterOrFn<T>,
  ) => StringValidator<T | Validator.TDefault>;

  /**
   * 把空字符串 `''` 设置为合法的值。
   * 非严格模式下默认把 `''` 当成缺省；严格模式下 `''` 本身就是合法值，无需再调用。
   */
  allowEmptyString(): StringValidator<T> {
    const validator = this.copy();
    validator.config.allowEmpty = true;
    return validator;
  }

  protected override isEmpty(value: any): boolean {
    if (value === '' && this.config.allowEmpty) return false;
    return super.isEmpty(value);
  }

  protected validateString(value: string): ValidateResult.Any<string> {
    return ValidateResult.accept(value);
  }

  declare protected copy: () => StringValidator<T>;

  protected override toDocument(): OpenAPI.SchemaObject {
    return super.toDocument();
  }
}
