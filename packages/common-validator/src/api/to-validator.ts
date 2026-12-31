import { Validator } from '../base';
import { ValidatorSchema } from '../base/validator-schema';
import { ObjectValidator } from '../validators';

/**
 * 可递归嵌套的字段表；裸对象会在 `toValidator` / `schema` 入库时转为 `rule.object(...)`
 */
export type ValidatorFieldTable = {
  [key: string]: ValidatorToken;
};

export type ValidatorToken = Validator | ValidatorSchema<any> | ValidatorFieldTable;

/**
 * 将字段表中的嵌套裸对象 / schema 规范化为 Validator，供 `schema` 入库使用
 */
export type NormalizeFieldTable<T> = {
  [K in keyof T]: NormalizeValidatorToken<T[K]>;
};

/**
 * 将单个 ValidatorToken 规范化为 Validator。
 * 已是 Validator 时原样保留，以便带上字段表 / additional 等 token 泛型。
 */
export type NormalizeValidatorToken<T> =
  T extends Validator<any>
    ? T
    : T extends ValidatorSchema<infer R>
      ? ObjectValidator<Validator.Infer<T>, R>
      : T extends object
        ? ObjectValidator<Validator.Infer<T>, NormalizeFieldTable<T>>
        : never;

export function toValidator(validator: ValidatorToken): Validator;
export function toValidator(validator: undefined): undefined;
export function toValidator(validator: ValidatorToken | undefined): Validator | undefined;
export function toValidator(
  validator: ValidatorToken | undefined,
): Validator | undefined {
  if (!validator) return;
  if (validator instanceof Validator) return validator;
  if (validator instanceof ValidatorSchema) {
    const objectValidator = new ObjectValidator(validator['rules']);
    if (validator['name'] !== undefined) {
      objectValidator['config'].refName = validator['name'];
    }
    return objectValidator;
  }
  return new ObjectValidator(normalizeFieldTable(validator));
}

/**
 * 逐字段转为 Validator；嵌套裸对象 / schema 经 `toValidator` 转为 `ObjectValidator`
 */
export function normalizeFieldTable(
  fields: Record<string, ValidatorToken>,
): Record<string, Validator> {
  const result: Record<string, Validator> = {};
  for (const key of Object.keys(fields)) {
    result[key] = toValidator(fields[key]!);
  }
  return result;
}
