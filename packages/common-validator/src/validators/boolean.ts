import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator } from '../base';

export declare namespace BooleanValidator {
  export interface Options<T> extends Validator.Options<T> {
    truthyValues?: any[];
    falsyValues?: any[];
  }
}

export class BooleanValidator<T = boolean> extends Validator<T> {
  declare protected config: BooleanValidator.Options<T>;

  /**
   * 开启严格模式后：
   * - 未自定义真假值时，只接受 `true` / `false`
   * - 已通过 `setTruthyValues()` / `setFalsyValues()` 指定的表仍然生效
   */
  declare public strict: (is?: boolean) => this;
  declare public optional: () => BooleanValidator<T | Validator.TOptional>;
  declare public required: () => BooleanValidator<Exclude<T, Validator.TOptional>>;
  declare public nullable: () => BooleanValidator<T | null>;
  declare public default: (
    boolValue: boolean,
  ) => BooleanValidator<T | Validator.TDefault>;

  /**
   * 重新设置真值。默认值：`[true, 'true']`；严格模式未自定义时只接受 `true`
   * ```typescript
   * boolean.setTruthyValues([true, 'yes']);
   * boolean.setTruthyValues(['on', 'good']);
   * ```
   */
  public setTruthyValues(values: any[]): BooleanValidator<T> {
    const validator = this.copy();
    validator.config.truthyValues = values;
    return validator;
  }

  /**
   * 重新设置假值。默认值：`[false, 'false']`；严格模式未自定义时只接受 `false`
   * ```typescript
   * boolean.setFalsyValues([false, 'no']);
   * boolean.setFalsyValues(['off', 'bad']);
   * ```
   */
  public setFalsyValues(values: any[]): BooleanValidator<T> {
    const validator = this.copy();
    validator.config.falsyValues = values;
    return validator;
  }

  protected validateValue(
    value: any,
    _key: string,
    label: string,
  ): ValidateResult.Any<boolean> {
    const {
      strict,
      truthyValues = strict ? [true] : [true, 'true'],
      falsyValues = strict ? [false] : [false, 'false'],
    } = this.config;

    if (truthyValues.includes(value)) {
      return ValidateResult.accept(true);
    }

    if (falsyValues.includes(value)) {
      return ValidateResult.accept(false);
    }

    return ValidateResult.deny(i18n.t('validator.boolean.must_be_boolean', { label }));
  }

  declare protected copy: () => BooleanValidator<T>;

  protected override toDocument(): OpenAPI.SchemaObject {
    return {
      type: 'boolean',
    };
  }
}
