import { toArray } from '@aomex/internal-tools';
import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator } from '../base';
import { toDocument } from '../api/to-document';
import {
  toValidator,
  type NormalizeValidatorToken,
  type ValidatorToken,
} from '../api/to-validator';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export declare namespace ObjectValidator {
  export type Property = Record<string, Validator>;

  export interface Options<T> extends Validator.Options<T> {
    properties?: Property;
    keepAdditional?: boolean | { key?: RegExp[]; value?: Validator<any> };
  }
}

export class ObjectValidator<
  T = Validator.TObject,
  Props = undefined,
  Additional = undefined,
> extends Validator<T> {
  declare protected config: ObjectValidator.Options<T>;

  constructor(properties?: ObjectValidator.Property) {
    super();
    this.config.properties = properties;
  }

  /**
   * 开启严格模式后：
   * - 只接受对象，不再从 JSON 字符串解析
   * 子规则不受影响；要连同子规则一起开启，用 `deepStrict()`。
   */
  declare public strict: (is?: boolean) => this;

  /**
   * 当前对象及全部子规则开启严格模式。
   */
  declare public deepStrict: (is?: boolean) => this;

  declare public optional: () => ObjectValidator<
    T | Validator.TOptional,
    Props,
    Additional
  >;
  declare public required: () => ObjectValidator<
    Exclude<T, Validator.TOptional>,
    Props,
    Additional
  >;
  declare public nullable: () => ObjectValidator<T | null, Props, Additional>;
  declare public default: (
    object: Validator.ParameterOrFn<T>,
  ) => ObjectValidator<T | Validator.TDefault, Props, Additional>;

  /**
   * 保留未被验证的键值对。对象中包含动态字段时，无法使用具体的结构体描述出对象的组成。
   *
   * 有以下几种保留规则：
   * 1. 不提供参数，则保留所有的属性和值；
   * 2. 提供`key`，则保留 键 能匹配正则表达式的键值对；
   * 3. 提供`value`，则保留 值 能匹配验证器的键值对，同时值会根据验证器逻辑做相应的修正；
   * 4. 提供`key`和`value`，则保留能同时满足规则2和3的键值对。
   *
   * ```typescript
   * const v = rule.object();
   *
   * // { a: 'x', b: 1, c: true } -> { a: 'x', b: 1, c: true }
   * v.additional();
   *
   * // { a: 'x', b: 1, c: true } -> { a: 'x' }
   * v.additional({ value: rule.string() });
   *
   * // { a: 'x', b: 1, c: true } -> { a: 'x', c: true }
   * v.additional({ key: /^(a|c)$/ });
   *
   * // { a: 'x', b: 1, c: true } -> { c: true }
   * v.additional({ key: /^(a|c)$/, value: rule.boolean() });
   *
   * // { a: 'x', b: 1, c: true } -> { }
   * v.additional({ key: /^(a|c)$/, value: rule.number() });
   * ```
   */
  public additional(): ObjectValidator<
    T extends Validator.TObject
      ? { [K: string]: unknown }
      : T extends null
        ? null
        : T & { [K: string]: unknown },
    Props
  >;
  public additional(opts: {
    key: RegExp | RegExp[];
    value?: undefined;
  }): ObjectValidator<
    (T extends Validator.TObject ? unknown : T) & { [K: string]: unknown },
    Props
  >;
  public additional<Value extends ValidatorToken>(opts: {
    key?: RegExp | RegExp[];
    value: Value;
  }): ObjectValidator<
    T extends Validator.TObject
      ? { [K: string]: Validator.Infer<Value> }
      : T extends null
        ? null
        : T & { [K: string]: Validator.Infer<Value> },
    Props,
    NormalizeValidatorToken<Value>
  >;
  public additional(
    opts: {
      key?: RegExp | RegExp[];
      value?: ValidatorToken;
    } = {},
  ): ObjectValidator<any, Props, any> {
    const validator = this.copy();
    const keys = opts.key ? toArray(opts.key) : [];
    const key = keys.length ? keys : undefined;
    const value = opts.value === undefined ? undefined : toValidator(opts.value);
    validator.config.keepAdditional = !value && !key ? true : { key, value };
    return validator;
  }

  protected isPlainObject(value: any): value is object {
    return Object.prototype.toString.call(value) === '[object Object]';
  }

  /**
   * 非严格模式下，对象自身仍把 `''` 当成空值，保持表单缺省约定。
   * 严格模式下 `''` 是已传入的值，会按对象类型校验失败。
   * 组合器询问是否缺省时，`''` 是已传入的值，不能再当成没填。
   */
  protected override isAbsentForCombinator(value: any): boolean {
    if (value === '') return false;
    return super.isAbsentForCombinator(value);
  }

  protected async validateValue(
    origin: Record<string, any>,
    key: string,
    label: string,
  ): Promise<ValidateResult.Any<object>> {
    const { properties, strict, keepAdditional = false } = this.config;

    if (!this.isPlainObject(origin)) {
      let valid = false;
      if (!strict && typeof origin === 'string') {
        try {
          origin = JSON.parse(origin);
          valid = this.isPlainObject(origin);
        } catch {}
      }
      if (!valid) {
        return ValidateResult.deny(i18n.t('validator.object.must_be_object', { label }));
      }
    }

    let obj: Record<string, any> = {};

    if (properties) {
      const error: ValidateResult.Denied = {
        errors: [],
      };

      await Promise.all(
        Object.entries(properties).map(async ([propKey, validator]) => {
          const result = await validator['validate'](
            origin[propKey],
            propKey,
            label && key ? `${label}.${propKey}` : propKey,
          );

          if (ValidateResult.noError(result)) {
            obj[propKey] = result.data;
          } else {
            error.errors = error.errors.concat(result.errors!);
          }
        }),
      );

      if (error.errors.length) return error;
    }

    if (keepAdditional) {
      const trustedKeys = properties ? Object.keys(properties) : [];
      for (const propKey of Object.keys(origin)) {
        if (trustedKeys.includes(propKey) || FORBIDDEN_KEYS.has(propKey)) continue;
        if (keepAdditional === true) {
          obj[propKey] = origin[propKey];
          continue;
        }
        if (keepAdditional.key) {
          if (keepAdditional.key.every((reg) => !reg.test(propKey))) continue;
        }
        if (keepAdditional.value) {
          const result = await keepAdditional.value['validate'](origin[propKey], propKey);
          if (ValidateResult.noError(result)) {
            obj[propKey] = result.data;
          }
        } else {
          obj[propKey] = origin[propKey];
        }
      }
    }

    if (!properties && !keepAdditional) {
      for (const propKey of Object.keys(origin)) {
        if (FORBIDDEN_KEYS.has(propKey)) continue;
        obj[propKey] = origin[propKey];
      }
    }

    return ValidateResult.accept(obj);
  }

  declare protected copy: () => ObjectValidator<T, Props, Additional>;

  protected override nested(): Validator[] {
    const { properties, keepAdditional } = this.config;
    const nested = properties ? Object.values(properties) : [];
    if (keepAdditional && typeof keepAdditional === 'object' && keepAdditional.value) {
      nested.push(keepAdditional.value);
    }
    return nested;
  }

  protected override propagateStrict(is: boolean): void {
    const { properties, keepAdditional } = this.config;
    if (properties) {
      this.config.properties = Object.fromEntries(
        Object.entries(properties).map(([key, child]) => [key, child.deepStrict(is)]),
      );
    }
    if (keepAdditional && typeof keepAdditional === 'object' && keepAdditional.value) {
      this.config.keepAdditional = {
        ...keepAdditional,
        value: keepAdditional.value.deepStrict(is),
      };
    }
  }

  protected override copyConfig(prev: ObjectValidator): this {
    super.copyConfig(prev);
    this.config.properties = prev.config.properties && {
      ...prev.config.properties,
    };
    return this;
  }

  protected override toDocument(): OpenAPI.SchemaObject {
    const { properties = {}, keepAdditional } = this.config;

    const hasSpecificProperties = !!Object.keys(properties).length;
    const schemas: NonNullable<OpenAPI.SchemaObject['properties']> = {};
    const requiredProperties: string[] = [];
    if (hasSpecificProperties) {
      Object.entries(properties).forEach(([key, validator]) => {
        const docs = toDocument(validator);
        schemas[key] = docs.schema!;
        docs.required && requiredProperties.push(key);
      });
    }

    let additionalProperties: OpenAPI.SchemaObject['additionalProperties'];
    if (keepAdditional === undefined) {
      additionalProperties = !hasSpecificProperties;
    } else if (typeof keepAdditional === 'boolean') {
      additionalProperties = keepAdditional;
    } else if (!keepAdditional.value) {
      additionalProperties = true;
    } else {
      additionalProperties = toDocument(keepAdditional.value).schema;
    }

    return {
      type: 'object',
      properties: hasSpecificProperties ? schemas : undefined,
      required: requiredProperties.length ? requiredProperties : undefined,
      additionalProperties,
    };
  }
}
