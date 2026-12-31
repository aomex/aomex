import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator } from '../base';
import { toDocument } from '../api/to-document';

export declare namespace ArrayValidator {
  export type ItemOf<T> = Validator.ConvertOptional<T> extends (infer U)[] ? U : never;

  export interface Options<T> extends Validator.Options<T> {
    itemValidator?: Validator<any>;
    lengthRange: { min?: number; max?: number };
    fromString?: string | RegExp;
    force?: {
      mode: 'separator' | 'block';
      separator?: string | RegExp;
    };
    /**
     * - `true`：整项比较（规则见 `unique()`）
     * - 函数：按抽取结果比较
     */
    uniqueBy?: true | ((item: any) => unknown);
  }

  export interface LengthRange {
    min?: number;
    max?: number;
  }
}

/** 非严格模式与 `forceToArray('separator')` 的默认分隔符 */
const defaultSeparator = /\s*,\s*/;

export class ArrayValidator<T = unknown[], Item = undefined> extends Validator<T> {
  declare protected config: ArrayValidator.Options<T>;

  constructor(validator?: Validator<any>) {
    super();
    this.config.itemValidator = validator;
    this.config.lengthRange = {};
  }

  declare public optional: () => ArrayValidator<T | Validator.TOptional, Item>;
  declare public required: () => ArrayValidator<Exclude<T, Validator.TOptional>, Item>;
  declare public nullable: () => ArrayValidator<T | null, Item>;
  declare public default: (
    array: Validator.ParameterOrFn<T>,
  ) => ArrayValidator<T | Validator.TDefault, Item>;

  /**
   * 开启严格模式后：
   * - 只接受数组，不再把字符串按逗号拆开
   * 元素规则不受影响；要连同元素规则一起开启，用 `deepStrict()`。
   */
  declare public strict: (is?: boolean) => this;

  /**
   * 当前数组及元素规则开启严格模式。
   */
  declare public deepStrict: (is?: boolean) => this;

  /**
   * 强制将`非数组`的值转换成数组类型。
   * 非严格模式默认已按逗号拆字符串；这里用于改分隔符，或把输入整段收成单元素。
   *
   * @param mode 转换模式
   *
   * - `separator` 使用分割符号，把字符串拆分成数组
   * - `block` 把输入当成一个整体，作为数组的一个元素
   *
   * @param separator 分割符号，默认值：`new RegExp('\\s*,\\s*')`
   */
  forceToArray(mode: 'separator', separator?: string | RegExp): ArrayValidator<T, Item>;
  forceToArray(mode: 'block'): ArrayValidator<T, Item>;
  forceToArray(
    mode: 'separator' | 'block',
    separator?: string | RegExp,
  ): ArrayValidator<T, Item> {
    const validator = this.copy();
    validator.config.force = { mode, separator };
    return validator;
  }

  length(exactLength: number): this;
  length(range: ArrayValidator.LengthRange): this;
  length(data: number | ArrayValidator.LengthRange) {
    const validator = this.copy();
    validator.config.lengthRange =
      typeof data === 'number' ? { min: data, max: data } : data;
    return validator;
  }

  /**
   * 校验数组元素唯一（不做深比较）。
   *
   * 比较规则与 `Set` / `Map` 的键相同：`NaN` 与 `NaN` 视为相同，`+0` 与 `-0` 视为相同；
   * 对象按引用判断，内容相同但不是同一引用不算重复。
   *
   * - 无参：整项比较，文档输出 `uniqueItems: true`
   * - 字符串：仅允许元素类型上的固定 key（`keyof`），不支持 `'a.b'` 路径；不写入 OpenAPI
   * - 函数：自定义抽取后再比较；不写入 OpenAPI
   */
  unique(): this;
  unique<K extends keyof ArrayValidator.ItemOf<T> & string>(
    key: ArrayValidator.ItemOf<T> extends object ? K : never,
  ): this;
  unique(by: (item: ArrayValidator.ItemOf<T>) => unknown): this;
  unique(by?: string | ((item: any) => unknown)) {
    const validator = this.copy();
    if (arguments.length === 0) {
      validator.config.uniqueBy = true;
    } else if (typeof by === 'string') {
      const key = by;
      validator.config.uniqueBy = (item) => item?.[key];
    } else {
      validator.config.uniqueBy = by!;
    }
    return validator;
  }

  /**
   * 非严格模式下，数组自身仍把 `''` 当成空值，保持表单和查询字符串的缺省约定。
   * 严格模式下 `''` 是已传入的值，会按数组类型校验失败。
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
    const {
      force,
      strict,
      lengthRange: { min = 0, max = Infinity },
      itemValidator,
      uniqueBy,
    } = this.config;
    let items: any[] | undefined;
    if (Array.isArray(value)) {
      items = value.slice();
    } else if (force) {
      const { mode, separator = defaultSeparator } = force;
      switch (mode) {
        case 'block':
          items = [value];
          break;
        case 'separator':
          if (typeof value === 'string') {
            items = value.split(separator);
          }
          break;
      }
    } else if (!strict && typeof value === 'string') {
      items = value.split(defaultSeparator);
    }

    if (!Array.isArray(items)) {
      return ValidateResult.deny(i18n.t('validator.array.must_be_array', { label }));
    }

    const length = items.length;

    if (length < min || length > max) {
      return ValidateResult.deny(
        i18n.t('validator.array.length_not_in_range', { label }),
      );
    }

    if (itemValidator) {
      let error: ValidateResult.Denied = {
        errors: [],
      };

      await Promise.all(
        items.map(async (_, index, arr) => {
          const result = await itemValidator['validate'](
            arr[index],
            index.toString(),
            label && key ? `${label}.${index}` : index.toString(),
          );

          if (ValidateResult.noError(result)) {
            arr[index] = result.data;
          } else {
            error.errors = error.errors.concat(result.errors!);
          }
        }),
      );

      if (error.errors.length) return error;
    }

    if (uniqueBy) {
      const seen = new Set<unknown>();
      const pick = uniqueBy === true ? (item: unknown) => item : uniqueBy;
      for (const item of items) {
        const fingerprint = pick(item);
        if (seen.has(fingerprint)) {
          return ValidateResult.deny(i18n.t('validator.array.not_unique', { label }));
        }
        seen.add(fingerprint);
      }
    }

    return ValidateResult.accept(items);
  }

  declare protected copy: () => ArrayValidator<T, Item>;

  protected override nested(): Validator[] {
    const { itemValidator } = this.config;
    return itemValidator ? [itemValidator] : [];
  }

  protected override propagateStrict(is: boolean): void {
    const [itemValidator] = this.nested();
    if (itemValidator) {
      this.config.itemValidator = itemValidator.deepStrict(is);
    }
  }

  protected override toDocument(): OpenAPI.SchemaObject {
    const { itemValidator, lengthRange, uniqueBy } = this.config;

    return {
      type: 'array',
      items: (itemValidator && toDocument(itemValidator).schema) || {},
      minItems: lengthRange.min,
      maxItems: lengthRange.max,
      uniqueItems: uniqueBy === true || undefined,
    };
  }
}
