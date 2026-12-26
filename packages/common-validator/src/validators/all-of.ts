import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator, type TransformedValidator } from '../base';
import { toDocument } from '../api/to-document';
import { CombinatorValidator } from './combinator';

export declare namespace AllOfValidator {
  export interface Options<T> extends Validator.Options<T> {
    validators: Validator[];
  }
}

export class AllOfValidator<
  T = never,
  Members = undefined,
> extends CombinatorValidator<T> {
  declare protected config: AllOfValidator.Options<T>;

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
  ) => AllOfValidator<T, Members>;
  declare public optional: () => AllOfValidator<T | Validator.TOptional, Members>;
  declare public required: () => AllOfValidator<Exclude<T, Validator.TOptional>, Members>;
  declare public nullable: () => AllOfValidator<T | null, Members>;

  protected async validateValue(
    value: any,
    key: string,
    label: string,
  ): Promise<ValidateResult.Any<any>> {
    const { validators } = this.config;

    for (let i = 0; i < validators.length; ++i) {
      const validator = validators[i]! as AllOfValidator;
      const result = await validator.validate(value, key, label);
      if (ValidateResult.noError(result)) {
        value = result.data;
      } else {
        return ValidateResult.deny(i18n.t('validator.all_of.not_match_all', { label }));
      }
    }

    return ValidateResult.accept(value);
  }

  protected override copyConfig(prev: AllOfValidator): this {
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
      allOf: validators.map((validator) => toDocument(validator).schema!),
    };
  }
}
