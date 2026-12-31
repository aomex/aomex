import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import type { ValidatorSchema } from './validator-schema';
import type { TransformedValidator } from './transformed-validator';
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

  /**
   * `refine` 看到的值：已通过当前规则校验。
   * `optional()` 之后包含 `undefined`，`nullable()` 之后包含 `null`。
   */
  export type RefineValue<T> = ConvertOptional<T>;

  export type RefineCheck<T> = (value: RefineValue<T>) => boolean | Promise<boolean>;

  /**
   * `refine` 失败文案。字符串在调用时固定；函数在校验失败当下执行，
   * 可按当前值生成文案，或在此时再取 i18n。
   */
  export type RefineMessage<T> = string | ((value: RefineValue<T>) => string);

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
    /**
     * `transform` / `refine` 按调用顺序执行。
     * 断言参数用 `any`，避免 `Validator<T>` 因回调逆变无法再赋给
     * `Validator<unknown>` / 字段表。
     */
    posts?: (
      | { kind: 'transform'; fn: (value: any) => Promise<any> | any }
      | {
          kind: 'refine';
          check: (value: any) => boolean | Promise<boolean>;
          message?: string | ((value: any) => string);
        }
    )[];
    /**
     * 缺省只跑该下标及之后的 `posts`。
     * `optional()` / `default()` 时记为当前 `posts` 长度。
     */
    emptyPostFrom?: number;
    /**
     * `null` 只跑该下标及之后的 `posts`。
     * `nullable()` 时记为当前 `posts` 长度。
     */
    nullPostFrom?: number;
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
    source: Validator<any> | Record<string, Validator<any>>,
    Type: abstract new (...args: any[]) => object,
  ): boolean {
    const roots = source instanceof Validator ? [source] : Object.values(source);
    const walk = (validator: Validator<any>): boolean => {
      if (validator instanceof Type) return true;
      return validator.nested().some(walk);
    };
    return roots.some(walk);
  }

  /**
   * 开启/关闭当前验证器的严格模式。具体限制由当前规则决定。
   * 子验证器不受影响；要连同全部子节点一起改，用 `deepStrict()`。
   * 严格模式下 `''` 算已给出的值，不再当成缺省。
   * @param is 是否开启，默认值：`true`
   */
  public strict(is: boolean = true): this {
    const validator = this.copy() as this;
    validator.config.strict = is;
    return validator;
  }

  /**
   * 开启/关闭当前验证器及全部子验证器的严格模式。
   * 严格模式下 `''` 算已给出的值，不再当成缺省。
   * @param is 是否开启，默认值：`true`
   */
  public deepStrict(is: boolean = true): this {
    const validator = this.strict(is);
    validator.propagateStrict(is);
    return validator;
  }

  /**
   * 把严格状态传给嵌套规则。
   * 叶子规则没有子节点，默认不做事；有嵌套规则的验证器自行覆盖并写回。
   */
  protected propagateStrict(_is: boolean): void {}

  /**
   * 扩展openapi的配置
   * - **replace:** 本次设置直接覆盖原来的扩展配置
   * - **merge:** 本次设置通过`Object.assign`的形式合并到原来的扩展配置
   * @param mode 默认值：`merge`
   */
  public docs(
    docs: Validator.PartialOpenAPISchema,
    mode: Validator.DocumentMergeMode = 'merge',
  ): this {
    const validator = this.copy();
    validator.config.docs =
      mode === 'merge' ? { ...validator.config.docs, ...docs } : docs;
    return validator as this;
  }

  /**
   * 校验通过后改写当前位置的数据，可以把数据转换成任何格式。
   * 之后仍可继续 `refine()` / `transform()`；连续多次转换按调用顺序执行，后一次看到前一次的结果。
   * ```typescript
   * // 最终返回类型：string
   * rule.string()
   * // 最终返回类型：Array<string>
   * rule.string().transform((value) => [value])
   * ```
   */
  public transform<T1>(fn: Validator.TransformFn<T, T1>): TransformedValidator<T1> {
    const validator = this.copy();
    validator.appendPost({ kind: 'transform', fn });
    return validator as TransformedValidator<T1>;
  }

  /**
   * 在规则定义完成之后追加自定义断言。不改变缺省 / 可空语义。
   * 写在 `optional()` / `nullable()` 之后时，对应空值会进入断言；
   * 写在它们之前时，后加的空值层会截住空值，这次断言看不到。
   * 组合器子规则接受或转换后的值会进入断言。
   * `transform()` 之后仍可继续断言，此时看到的是转换后的值。
   * Infer 保持原类型。
   * 第二参可以是固定字符串，或在失败当下根据当前值生成文案的函数。
   */
  public refine(
    check: Validator.RefineCheck<T>,
    message?: Validator.RefineMessage<T>,
  ): this {
    const validator = this.copy();
    validator.appendPost({
      kind: 'refine',
      check,
      message,
    });
    return validator as this;
  }

  /**
   * 值如果是 `undefined`、`null` 或者没传入，会直接转换成 `undefined`。
   * 非严格模式下 `''` 也视为缺省；严格模式下 `''` 是已给出的值。
   *
   * 注意：如果执行了`default(...)`，则无需再执行`optional()`
   *
   * 注意：如果设置了`nullable()`，则`null`不做处理
   */
  protected optional(): Validator {
    const validator = this.copy();
    validator.config.required = false;
    validator.markEmptyPostFrom();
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
    validator.markNullPostFrom();
    return validator;
  }

  /**
   * 如果值为空或者没传入，则使用该默认值，而且无需验证。
   * 非严格模式下 `''` 会触发默认值；严格模式下 `''` 是已给出的值。
   *
   * 注意：如果执行了`default(...)`，则无需再执行`optional()`
   */
  protected default(value: any): Validator {
    const validator = this.copy();
    validator.config.required = false;
    validator.config.defaultValue = value;
    validator.markEmptyPostFrom();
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
        if (!required) return this.runPosts(value, label, this.emptyPostFrom());
        return ValidateResult.deny(i18n.t('validator.required', { label }));
      }
    }

    if (this.isValidNull(value)) {
      return this.runPosts(value, label, this.nullPostFrom());
    }

    const result = await this.validateValue(value, key, label);
    if (!ValidateResult.noError(result)) return result;
    return this.acceptValidated(result.data, label);
  }

  /**
   * 校验通过后按调用顺序执行 transform 与 refine。
   */
  protected async acceptValidated(
    data: any,
    label: string,
  ): Promise<ValidateResult.Any<any>> {
    return this.runPosts(data, label, 0);
  }

  /**
   * 从 `fromIndex` 起按追加顺序执行 transform 与 refine。
   * 缺省 / `null` 会把起点推到最近一次对应空值层之后。
   */
  protected async runPosts(
    data: any,
    label: string,
    fromIndex: number,
  ): Promise<ValidateResult.Any<any>> {
    const posts = this.config.posts;
    if (!posts) return ValidateResult.accept(data);
    for (let i = fromIndex; i < posts.length; ++i) {
      const step = posts[i]!;
      if (step.kind === 'transform') {
        data = await step.fn(data);
        continue;
      }
      if (!(await step.check(data))) {
        return ValidateResult.deny(this.resolveRefineMessage(step.message, data, label));
      }
    }
    return ValidateResult.accept(data);
  }

  /** 记录缺省后处理起点：此前追加的 post 不再看到缺省。 */
  protected markEmptyPostFrom(): void {
    this.config.emptyPostFrom = this.config.posts?.length ?? 0;
  }

  /** 记录 `null` 后处理起点：此前追加的 post 不再看到 `null`。 */
  protected markNullPostFrom(): void {
    this.config.nullPostFrom = this.config.posts?.length ?? 0;
  }

  protected emptyPostFrom(): number {
    return this.config.emptyPostFrom ?? 0;
  }

  protected nullPostFrom(): number {
    return this.config.nullPostFrom ?? 0;
  }

  /**
   * 解析 `refine` 失败文案。函数在校验失败当下执行。
   */
  protected resolveRefineMessage(
    message: string | ((value: any) => string) | undefined,
    value: any,
    label: string,
  ): string {
    if (typeof message === 'function') return message(value);
    return message ?? i18n.t('validator.refine.not_match', { label });
  }

  /**
   * 追加后处理步骤。`refine` 与 `transform` 都按调用顺序保留。
   */
  protected appendPost(step: NonNullable<Validator.Options<T>['posts']>[number]): void {
    this.config.posts = [...(this.config.posts ?? []), step];
  }

  /**
   * 缺省：`undefined`、未声明 `nullable()` 的 `null`。
   * 非严格模式下 `''` 也算缺省，方便表单和 query；严格模式下 `''` 是已给出的值。
   */
  protected isEmpty(value: any): boolean {
    return (
      value === undefined ||
      (!this.config.nullable && value === null) ||
      (!this.config.strict && value === '')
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

  protected copyConfig(prev: Validator<any>): this {
    // @ts-expect-error
    this.config = { ...prev.config };
    if (prev.config.posts) {
      this.config.posts = prev.config.posts.map((item) => ({ ...item }));
    }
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
