import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator, type TransformedValidator } from '../base';
import { toDocument } from '../api/to-document';
import { CombinatorValidator } from './combinator';

export declare namespace AnyOfValidator {
  export interface Options<T> extends Validator.Options<T> {
    validators: Validator[];
  }
}

export class AnyOfValidator<
  T = never,
  Members = undefined,
> extends CombinatorValidator<T> {
  declare protected config: AnyOfValidator.Options<T>;

  constructor(validators: [Validator, ...Validator[]]) {
    super();
    this.config.validators = validators;
  }

  declare public docs: (
    docs: Validator.PartialOpenAPISchema,
    mode?: Validator.DocumentMergeMode,
  ) => this;
  declare public transform: <T1>(
    fn: Validator.TransformFn<T, T1>,
  ) => TransformedValidator<T1>;
  declare public refine: (
    check: Validator.RefineCheck<T>,
    message?: Validator.RefineMessage<T>,
  ) => AnyOfValidator<T, Members>;
  declare public optional: () => AnyOfValidator<T | Validator.TOptional, Members>;
  declare public required: () => AnyOfValidator<Exclude<T, Validator.TOptional>, Members>;
  declare public nullable: () => AnyOfValidator<T | null, Members>;

  protected async validateValue(
    value: any,
    key: string,
    label: string,
  ): Promise<ValidateResult.Any<any>> {
    const { validators } = this.config;
    let matched = false;

    for (let i = 0; i < validators.length; ++i) {
      const validator = validators[i]! as AnyOfValidator;
      const result = await validator.validate(value, key, label);
      if (ValidateResult.noError(result)) {
        value = result.data;
        matched = true;
      }
    }

    return matched
      ? ValidateResult.accept(value)
      : ValidateResult.deny(i18n.t('validator.any_of.not_match_rule', { label }));
  }

  protected override copyConfig(prev: AnyOfValidator): this {
    super.copyConfig(prev);
    this.config.validators = [...prev.config.validators];
    return this;
  }

  protected override nested(): Validator[] {
    return this.config.validators;
  }

  protected override toDocument(): OpenAPI.SchemaObject {
    const { validators } = this.config;
    return {
      anyOf: validators.map((validator) => toDocument(validator).schema!),
    };
  }
}
