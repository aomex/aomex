import { Validator } from './validator';

/**
 * `transform()` 之后的校验器。当前位置的值已换成转换结果。
 * 仍可继续 `refine()` / `transform()`，以及 `optional()` / `nullable()` / `required()`。
 * 原类型校验（如 `length()`）和按输入填缺省的 `default()` 不再暴露。
 *
 * 仅作为类型出口：运行时实例仍是原来的校验器子类。
 */
export abstract class TransformedValidator<T = unknown> extends Validator<T> {
  declare public docs: (
    docs: Validator.PartialOpenAPISchema,
    mode?: Validator.DocumentMergeMode,
  ) => this;
  declare public optional: () => TransformedValidator<T | Validator.TOptional>;
  declare public required: () => TransformedValidator<Exclude<T, Validator.TOptional>>;
  declare public nullable: () => TransformedValidator<T | null>;
  declare public refine: (
    check: Validator.RefineCheck<T>,
    message?: Validator.RefineMessage<T>,
  ) => TransformedValidator<T>;
  declare public transform: <T1>(
    fn: Validator.TransformFn<T, T1>,
  ) => TransformedValidator<T1>;

  /** 仅类型标记，用于在类型上识别 `transform()` 之后的校验器。 */
  declare protected readonly _transformed_validator_: true;
}
