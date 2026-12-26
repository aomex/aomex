import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator, type TransformedValidator } from '../base';
import { toDocument } from '../api/to-document';
import { toValidator, type ValidatorToken } from '../api/to-validator';

export declare namespace TupleValidator {
  export type Infer<T extends readonly unknown[]> = {
    -readonly [K in keyof T]: Validator.Infer<T[K]>;
  };

  export type ReplaceRest<T, Prefix, Item> = T extends
    Validator.TOptional | Validator.TDefault | null
    ? T
    : Prefix extends readonly unknown[]
      ? [...Prefix, ...Item[]]
      : T extends readonly unknown[]
        ? [...T, ...Item[]]
        : never;

  export type FixedPrefix<T, PreviousPrefix> = PreviousPrefix extends readonly unknown[]
    ? PreviousPrefix
    : Extract<T, readonly unknown[]>;

  export interface Options<T> extends Validator.Options<T> {
    tupleValidators: Validator[];
    restValidator?: Validator;
  }
}

export class TupleValidator<
  T = unknown[],
  FixedPrefix = undefined,
  Items = undefined,
  Rest = undefined,
> extends Validator<T> {
  declare protected config: TupleValidator.Options<T>;

  constructor(tupleValidators: Validator[] = [], restValidator?: Validator) {
    super();
    this.config.tupleValidators = tupleValidators;
    this.config.restValidator = restValidator;
  }

  declare public docs: (
    docs: Validator.PartialOpenAPISchema,
    mode?: Validator.DocumentMergeMode,
  ) => this;
  declare public optional: () => TupleValidator<
    T | Validator.TOptional,
    FixedPrefix,
    Items,
    Rest
  >;
  declare public required: () => TupleValidator<
    Exclude<T, Validator.TOptional>,
    FixedPrefix,
    Items,
    Rest
  >;
  declare public nullable: () => TupleValidator<T | null, FixedPrefix, Items, Rest>;
  declare public default: (
    tuple: Validator.ParameterOrFn<T>,
  ) => TupleValidator<T | Validator.TDefault, FixedPrefix, Items, Rest>;
  declare public transform: <T1>(
    fn: Validator.TransformFn<T, T1>,
  ) => TransformedValidator<T1>;
  declare public refine: (
    check: Validator.RefineCheck<T>,
    message?: Validator.RefineMessage<T>,
  ) => TupleValidator<T, FixedPrefix, Items, Rest>;

  /**
   * 使用指定规则校验固定位置之后的零个或多个元素；再次调用会替换尾项规则。
   */
  public rest<const R extends ValidatorToken>(
    validator: R,
  ): TupleValidator<
    TupleValidator.ReplaceRest<T, FixedPrefix, Validator.Infer<R>>,
    TupleValidator.FixedPrefix<T, FixedPrefix>,
    Items,
    R
  > {
    const tuple = this.copy() as TupleValidator<
      TupleValidator.ReplaceRest<T, FixedPrefix, Validator.Infer<R>>,
      TupleValidator.FixedPrefix<T, FixedPrefix>,
      Items,
      R
    >;
    tuple.config.restValidator = toValidator(validator);
    return tuple;
  }

  /**
   * 元组自身仍把 `''` 当成空值，保持表单缺省约定。
   * 组合器询问是否缺省时，`''` 是已传入的值，不能再当成没填。
   */
  protected override isAbsentForCombinator(value: any): boolean {
    if (value === '') return false;
    return super.isAbsentForCombinator(value);
  }

  protected async validateValue(
    value: any,
    key: string,
    label: string,
  ): Promise<ValidateResult.Any<any[]>> {
    if (!Array.isArray(value)) {
      return ValidateResult.deny(i18n.t('validator.array.must_be_array', { label }));
    }

    const { tupleValidators, restValidator } = this.config;
    if (
      value.length < tupleValidators.length ||
      (!restValidator && value.length !== tupleValidators.length)
    ) {
      return ValidateResult.deny(
        i18n.t('validator.array.length_not_in_range', { label }),
      );
    }

    const results = await Promise.all(
      Array.from({ length: value.length }, (_, index) => {
        const validator =
          index < tupleValidators.length ? tupleValidators[index]! : restValidator!;
        return validator['validate'](
          value[index],
          index.toString(),
          label && key ? `${label}.${index}` : index.toString(),
        );
      }),
    );

    const output = value.slice();
    const errors: string[] = [];
    for (let index = 0; index < results.length; index++) {
      const result = results[index]!;
      if (ValidateResult.noError(result)) {
        output[index] = result.data;
      } else {
        errors.push(...result.errors!);
      }
    }

    return errors.length ? { errors } : ValidateResult.accept(output);
  }

  declare protected copy: () => TupleValidator<T, FixedPrefix, Items, Rest>;

  protected override nested(): Validator[] {
    return this.config.restValidator
      ? [...this.config.tupleValidators, this.config.restValidator]
      : this.config.tupleValidators;
  }

  protected override copyConfig<TPrev, TPrevPrefix, TPrevItems, TPrevRest>(
    prev: TupleValidator<TPrev, TPrevPrefix, TPrevItems, TPrevRest>,
  ): this {
    super.copyConfig(prev);
    this.config.tupleValidators = prev.config.tupleValidators.slice();
    return this;
  }

  protected override toDocument(): OpenAPI.SchemaObject {
    const { tupleValidators, restValidator } = this.config;
    const length = tupleValidators.length;
    return {
      type: 'array',
      prefixItems: tupleValidators.map((validator) => toDocument(validator).schema),
      items: restValidator ? toDocument(restValidator).schema : false,
      minItems: length,
      maxItems: restValidator ? undefined : length,
    };
  }
}
