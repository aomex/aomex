import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import type { ValidatorSchema } from './validator-schema';
import { ValidateResult } from './validate-result';

export declare namespace Validator {
  export class TDefault {
    private _DEF_: '__default_value__';
  }
  export class TOptional {
    private _OPT_: '__optional_value__';
  }
  export class TObject {
    private _OBJ_: '__object_value__';
  }

  export type ConvertOptional<T> = TDefault extends T
    ? ConvertOptionalTo<T, never>
    : ConvertOptionalTo<T, undefined>;
  export type ConvertOptionalTo<T, K extends undefined | never> = T extends TOptional
    ? K
    : T extends TDefault
      ? never
      : T extends TObject
        ? { [K: string]: unknown }
        : T;

  export interface TransformFn<T, T1> {
    (data: ConvertOptional<T>): Promise<T1> | T1;
  }

  export type ParameterOrFn<T> =
    ConvertOptionalTo<T, never> | (() => ConvertOptionalTo<T, never>);

  export type Infer<T> =
    T extends ValidatorSchema<infer U>
      ? Infer<U>
      : T extends Validator<infer Type>
        ? Validator.ConvertOptional<Type>
        : // 字段表（可递归嵌套裸对象）；须排在 Validator / ValidatorSchema 之后
          T extends object
          ? keyof T extends never
            ? {}
            : EmptyObjectToUnknown<{
                [K in keyof T as true extends HasUndefined<T[K]> ? never : K]: Infer<
                  T[K]
                >;
              }> &
                EmptyObjectToUnknown<{
                  [K in keyof T as true extends HasUndefined<T[K]> ? K : never]?: Infer<
                    T[K]
                  >;
                }>
          : never;

  type EmptyObjectToUnknown<T extends object> = keyof T extends never ? unknown : T;
  type HasUndefined<T> =
    T extends Validator<infer Type>
      ? undefined extends Validator.ConvertOptional<Type>
        ? true
        : false
      : false;

  type HasNull<T> =
    T extends Validator<infer Type> ? (null extends Type ? true : false) : false;

  type HasDefault<T> =
    T extends Validator<infer Type>
      ? Validator.TDefault extends Type
        ? true
        : false
      : false;

  export type PartialOpenAPISchema = Pick<
    OpenAPI.SchemaObject,
    'title' | 'description' | 'deprecated' | 'example' | 'externalDocs'
  >;

  export type DocumentMergeMode = 'merge' | 'replace';

  export interface Options<Type> {
    defaultValue?: Type | (() => Type);
    required: boolean;
    nullable: boolean;
    transform?: (value: any) => Promise<any> | any;
    docs?: PartialOpenAPISchema;
    strict: boolean;
    /**
     * - `string`：具名组件
     * - `true`：按内容 MD5 命名
     * - `undefined`：不生成 `x-ref`
     */
    refName?: string | true;
  }
}

export interface TransformedValidator<T> extends Validator<T> {}

export abstract class Validator<T = unknown> {
  protected readonly SubClass: new (...args: any[]) => Validator;

  constructor() {
    // @ts-expect-error
    this.SubClass = new.target;
  }

  protected readonly config: Validator.Options<T> = {
    required: true,
    nullable: false,
    strict: false,
  };

  /**
   * 判断验证器（含嵌套）中是否包含指定类型
   */
  public static has(
    source: Validator | Record<string, Validator>,
    Type: abstract new (...args: any[]) => object,
  ): boolean {
    const roots = source instanceof Validator ? [source] : Object.values(source);
    const walk = (validator: Validator): boolean => {
      if (validator instanceof Type) return true;
      return validator.nested().some(walk);
    };
    return roots.some(walk);
  }

  /**
   * @param is 是否开启，默认值：`true`
   */
  protected strict(is: boolean = true): this {
    const validator = this.copy();
    validator.config.strict = is;
    return validator as this;
  }

  /**
   * 扩展openapi的配置
   * - **replace:** 本次设置直接覆盖原来的扩展配置
   * - **merge:** 本次设置通过`Object.assign`的形式合并到原来的扩展配置
   * @param mode 默认值：`merge`
   */
  protected docs(
    docs: Validator.PartialOpenAPISchema,
    mode: Validator.DocumentMergeMode = 'merge',
  ): this {
    const validator = this.copy();
    validator.config.docs =
      mode === 'merge' ? { ...validator.config.docs, ...docs } : docs;
    return validator as this;
  }

  /**
   * 值如果是 `undefined, null, ''`或者没传入，以上情况会直接转换成`undefined`
   *
   * 注意：如果执行了`default(...)`，则无需再执行`optional()`
   *
   * 注意：如果设置了`nullable()`，则`null`不做处理
   */
  protected optional(): Validator {
    const validator = this.copy();
    validator.config.required = false;
    return validator;
  }

  /**
   * 将字段设为必填（`optional()` 的反向）。
   *
   * 若已设置 `default(...)`，则原样返回：缺省仍由默认值补齐，无需也不应清掉 default。
   */
  protected required(): Validator {
    const validator = this.copy();
    if (validator.config.defaultValue !== undefined) {
      return validator;
    }
    validator.config.required = true;
    return validator;
  }

  /**
   * 把`null`识别成合法的值
   * @see optional
   */
  protected nullable(): Validator {
    const validator = this.copy();
    validator.config.nullable = true;
    return validator;
  }

  /**
   * 数据验证成功最后会触发该方法，你可以把数据转换成任何格式
   * ```typescript
   * // 最终返回类型：string
   * rule.string()
   * // 最终返回类型：Array<string>
   * rule.string().transform((value) => [value])
   * ```
   */
  protected transform<T1>(fn: (value: any) => Promise<T1> | T1): Validator {
    const validator = this.copy();
    validator.config.transform = fn;
    return validator;
  }

  /**
   * 如果值为空或者没传入，则使用该默认值，而且无需验证
   *
   * 注意：如果执行了`default(...)`，则无需再执行`optional()`
   */
  protected default(value: any): Validator {
    const validator = this.copy();
    validator.config.required = false;
    validator.config.defaultValue = value;
    return validator;
  }

  protected async validate(
    value: any,
    key: string = '',
    label: string = '',
  ): Promise<ValidateResult.Any<any>> {
    const { defaultValue, required } = this.config;

    if (this.isEmpty(value)) {
      value = this.getDefaultValue(defaultValue);
      if (this.isEmpty(value)) {
        if (!required)
          return ValidateResult.accept(
            this.config.transform ? await this.config.transform(value) : value,
          );
        return ValidateResult.deny(i18n.t('validator.required', { label }));
      }
    }

    if (this.isValidNull(value)) {
      return ValidateResult.accept(
        this.config.transform ? await this.config.transform(value) : value,
      );
    }

    const result = await this.validateValue(value, key, label);
    if (ValidateResult.noError(result) && this.config.transform) {
      result.data = await this.config.transform(result.data);
    }
    return result;
  }

  protected isEmpty(value: any): boolean {
    return (
      value === undefined || (!this.config.nullable && value === null) || value === ''
    );
  }

  /**
   * 给组合器判断：这个值对当前规则来说，算不算「调用方没有给出有效值」。
   *
   * 叶子规则自己的 `optional()` / `default()` 看 `isEmpty()`，不走这里。
   * 组合器不能只看自己的 `isEmpty()`：必填组合器的 `isEmpty()` 恒为 false，
   * 否则 `undefined` 到不了子规则；但子规则仍可能把 `''` / `null` 当成没填。
   *
   * 默认与 `isEmpty()` 相同。对象、数组、元组会单独覆盖：组合器询问时，
   * `''` 是已传入的值，不能再当成没填。
   */
  protected isAbsentForCombinator(value: any): boolean {
    return this.isEmpty(value);
  }

  protected isValidNull(value: any) {
    return value === null && this.config.nullable;
  }

  protected getDefaultValue<T = any>(value: any): T | undefined {
    return typeof value === 'function' ? value() : value;
  }

  protected abstract validateValue(
    value: any,
    key: string,
    label: string,
  ): Promise<ValidateResult.Any<any>> | ValidateResult.Any<any>;

  protected copy(): Validator {
    return new this.SubClass().copyConfig(this);
  }

  protected copyConfig(prev: Validator): this {
    // @ts-expect-error
    this.config = { ...prev.config };
    // 形态已变，旧引用名不再适用
    delete this.config.refName;
    return this;
  }

  /**
   * 直接嵌套的子验证器，供 `Validator.has` 递归探测
   */
  protected nested(): Validator[] {
    return [];
  }

  protected toDocument(): OpenAPI.SchemaObject {
    return {};
  }
}
