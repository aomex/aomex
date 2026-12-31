import { toArray, type Union2Intersection } from '@aomex/internal-tools';
import {
  AllOfValidator,
  AnyOfValidator,
  AnyValidator,
  ArrayValidator,
  BigIntValidator,
  BooleanValidator,
  BufferValidator,
  DateValidator,
  DecimalValidator,
  EmailValidator,
  EnumValidator,
  enumLikeToRanges,
  type EnumLike,
  type EnumLikeValues,
  HashValidator,
  IntValidator,
  IpValidator,
  LiteralValidator,
  NumberValidator,
  ObjectValidator,
  OneOfValidator,
  StreamValidator,
  StringValidator,
  TupleValidator,
  UlidValidator,
  Uint8ArrayValidator,
  UrlValidator,
  UuidValidator,
  type LiteralValue,
} from '../validators';
import { Validator } from '../base';
import type { ValidatorSchema } from '../base/validator-schema';
import {
  type NormalizeFieldTable,
  type NormalizeValidatorToken,
  type ValidatorToken,
  toValidator,
} from './to-validator';

export class Rule {
  static register<T extends Rule, K extends keyof T>(
    this: new (...args: any[]) => T,
    name: K,
    SubValidator: new (...args: any[]) => Validator,
  ) {
    this.prototype[name] = () => new SubValidator();
  }

  /**
   * 规则以管道形式执行，需要匹配所有规则
   * ```typescript
   * rule.allOf([rule.number(), rule.string()]);
   * ```
   *
   * 非严格模式下 `''` 视为缺省；严格模式下 `''` 是已给出的值。
   * 子规则不受影响；要连同子规则一起开启，用 `deepStrict()`。
   */
  allOf<T extends ValidatorToken[], A extends ValidatorToken, B extends ValidatorToken>(
    rules: [rule1: A, rule2: B, ...others: T],
  ): AllOfValidator<
    Validator.Infer<A> &
      Validator.Infer<B> &
      Union2Intersection<{ [K in keyof T]: Validator.Infer<T[K]> }[number]>,
    [A, B, ...T]
  > {
    return new AllOfValidator(
      rules.map(toValidator) as [Validator<any>, ...Validator<any>[]],
    );
  }
  /**
   * 允许任何类型：
   * - string
   * - number
   * - boolean
   * - array
   * - object
   * - buffer
   * - uint8array
   *
   * 非严格模式下 `''` 视为缺省；严格模式下 `''` 是已给出的值。
   */
  any() {
    return new AnyValidator();
  }

  /**
   * 规则以管道形式执行，需要至少匹配一个规则
   * ```typescript
   * rule.anyOf([rule.number(), rule.string()]);
   * ```
   *
   * 非严格模式下 `''` 视为缺省；严格模式下 `''` 是已给出的值。
   * 子规则不受影响；要连同子规则一起开启，用 `deepStrict()`。
   */
  anyOf<T extends ValidatorToken[], A extends ValidatorToken, B extends ValidatorToken>(
    rules: [rule1: A, rule2: B, ...others: T],
  ): AnyOfValidator<
    | Validator.Infer<A>
    | Validator.Infer<B>
    | { [K in keyof T]: Validator.Infer<T[K]> }[number],
    [A, B, ...T]
  > {
    return new AnyOfValidator(
      rules.map(toValidator) as [Validator<any>, ...Validator<any>[]],
    );
  }

  /**
   * - 非严格模式：字符串会按逗号拆成数组；`''` 视为缺省
   * - 严格模式：只接受真正的数组；`''` 是已给出的值，按数组类型校验失败
   * 元素规则不受影响；要连同元素规则一起开启，用 `deepStrict()`。
   */
  array(): ArrayValidator<unknown[]>;
  array<T extends Validator<any>>(item: T): ArrayValidator<Validator.Infer<T>[], T>;
  array<T extends ValidatorSchema<any>>(
    item: T,
  ): ArrayValidator<
    Validator.Infer<T>[],
    ObjectValidator<
      Validator.Infer<T>,
      T extends ValidatorSchema<infer R> ? R : undefined
    >
  >;
  /**
   * 对象验证规则的快捷操作，等价于 `rule.array(rule.object({...}))`；
   * 嵌套裸对象同样会转为 `rule.object`
   */
  array<T extends { [key: string]: ValidatorToken }>(
    ruleObject: T,
  ): ArrayValidator<
    Validator.Infer<T>[],
    ObjectValidator<Validator.Infer<T>, NormalizeFieldTable<T>>
  >;
  array(values?: ValidatorToken) {
    return new ArrayValidator<any>(toValidator(values));
  }

  /**
   * 按位置校验异构数组；可用 `rest()` 校验固定位置之后的尾项。
   *
   * ```typescript
   * rule.tuple([rule.string(), rule.number()]);
   * rule.tuple([rule.string(), rule.number()]).rest(rule.boolean());
   * ```
   *
   * 非严格模式下 `''` 视为缺省；严格模式下 `''` 是已给出的值，按数组类型校验失败。
   * 子规则不受影响；要连同子规则一起开启，用 `deepStrict()`。
   */
  tuple<const T extends readonly ValidatorToken[]>(
    validators: T,
  ): TupleValidator<TupleValidator.Infer<T>, undefined, T> {
    return new TupleValidator(validators.map((validator) => toValidator(validator)));
  }

  /**
   * 大整数类型
   *
   * - 非严格模式：`number`、十进制字符串以及带 `n` 后缀的十进制字符串会尝试转成 `bigint`
   * - 严格模式：只接受 `bigint`，不再做上述转换
   */
  bigint() {
    return new BigIntValidator();
  }

  /**
   * - 非严格模式：默认真值 `[true, 'true']`，默认假值 `[false, 'false']`
   * - 严格模式：未自定义时只接受 `true` / `false`
   * - 已通过 `setTruthyValues()` / `setFalsyValues()` 指定的表，严格模式下仍然生效
   */
  boolean() {
    return new BooleanValidator();
  }

  /**
   * - 非严格模式：hex / base64 字符串会尝试还原成 `Buffer`
   * - 严格模式：只接受 `Buffer`，不再从字符串还原
   */
  buffer<T extends Buffer>() {
    return new BufferValidator<T>();
  }

  /**
   * `Uint8Array` 类型。`Buffer` 是其子类，也会被接受。
   *
   * - 非严格模式：hex / base64 字符串会尝试还原成 `Uint8Array`
   * - 严格模式：只接受 `Uint8Array`，不再从字符串还原
   */
  uint8array<T extends Uint8Array>() {
    return new Uint8ArrayValidator<T>();
  }

  /**
   * @param formats 设置解析字符串的格式，支持同时指定不同的格式并从左到右依次尝试。如果是标准的ISO时间格式或者时间戳则无需指定。
   *
   * - 非严格模式：时间戳、ISO 字符串以及指定 `formats` 的字符串会尝试解析成 `Date`
   * - 严格模式：只接受 `Date` 实例
   *
   * @link https://moment.github.io/luxon/#/formatting?id=table-of-tokens
   */
  date(...formats: string[]): DateValidator<Date> {
    return new DateValidator(formats);
  }

  /**
   * 高精度小数（decimal.js）
   *
   * - 非严格模式：`number` 和 `string` 会尝试转成 `Decimal`
   * - 严格模式：只接受 `Decimal` 实例，不再做上述转换
   */
  decimal() {
    return new DecimalValidator();
  }

  /**
   * 非严格模式下，`''` 以及 trim 后为空的空白视为缺省；严格模式下它们是已给出的字符串。
   */
  email() {
    return new EmailValidator();
  }

  /**
   * ```typescript
   * rule.enum(['a', 'b', 1]);
   * rule.enum(Color); // TS enum / 枚举对象
   * ```
   *
   * - 非严格模式：数字枚举可从数字字符串还原；布尔枚举可从 `'true'` / `'false'` 还原
   * - 严格模式：只接受枚举值本身，不再做上述转换
   */
  enum<const T extends string | number | boolean>(ranges: T[]): EnumValidator<T>;
  enum<const T extends readonly (string | number | boolean)[]>(
    ranges: T,
  ): EnumValidator<T[number]>;
  enum<const T extends EnumLike>(enumeration: T): EnumValidator<EnumLikeValues<T>>;
  enum(rangesOrEnum: Array<string | number | boolean> | EnumLike) {
    if (Array.isArray(rangesOrEnum)) {
      return new EnumValidator(toArray(rangesOrEnum, true));
    }
    return new EnumValidator(enumLikeToRanges(rangesOrEnum));
  }

  /**
   * 非严格模式下，`''` 以及 trim 后为空的空白视为缺省；严格模式下它们是已给出的字符串。
   */
  hash(algorithm: HashValidator.Algorithm) {
    return new HashValidator(algorithm);
  }

  /**
   * - 非严格模式：`string` 会尝试转成 `number`
   * - 严格模式：只接受 `number`，字符串不再转换
   */
  int() {
    return new IntValidator();
  }

  /**
   * ```typescript
   * rule.ip('v4');
   * rule.ip('v6');
   * rule.ip(['v4', 'v6']);
   * ```
   *
   * 非严格模式下，`''` 以及 trim 后为空的空白视为缺省；严格模式下它们是已给出的字符串。
   */
  ip(version: IpValidator.Version | [IpValidator.Version, ...IpValidator.Version[]]) {
    return new IpValidator(toArray(version));
  }

  /**
   * 精确匹配单个字面量（不做类型转换）
   * ```typescript
   * rule.literal('ok');
   * rule.literal(1);
   * rule.literal(true);
   * rule.literal(null);
   * ```
   *
   * 非严格模式下 `''` 视为缺省；严格模式下 `''` 是已给出的值。
   * 字面量为 `''` 时，空字符串始终是合法取值。
   */
  literal<const T extends LiteralValue>(value: T): LiteralValidator<T> {
    return new LiteralValidator(value);
  }

  /**
   * - 非严格模式：`string` 会尝试转成 `number`
   * - 严格模式：只接受 `number`，字符串不再转换
   */
  number() {
    return new NumberValidator();
  }

  /**
   * ```typescript
   * rule.object();
   * rule.object({
   *   id: rule.int(),
   *   profile: rule.object({
   *     sex: rule.enum(['unknown', 'male', 'female']),
   *   }),
   * });
   * rule.object(userSchema);
   * ```
   *
   * - 非严格模式：会尝试把 JSON 字符串解析成对象；`''` 视为缺省
   * - 严格模式：只接受对象；`''` 是已给出的值，按对象类型校验失败
   * 子规则不受影响；要连同子规则一起开启，用 `deepStrict()`。
   */
  object(): ObjectValidator<Validator.TObject>;
  object<T extends ValidatorSchema<any>>(
    properties: T,
  ): ObjectValidator<
    Validator.Infer<T>,
    T extends ValidatorSchema<infer R> ? R : undefined
  >;
  /**
   * 字段表可嵌套裸对象，等价于内层再包一层 `rule.object`
   */
  object<T extends { [key: string]: ValidatorToken }>(
    properties: T,
  ): ObjectValidator<Validator.Infer<T>, NormalizeFieldTable<T>>;
  object(properties?: ValidatorToken): ObjectValidator<any> {
    if (!properties) return new ObjectValidator();
    return toValidator(properties) as ObjectValidator<any>;
  }

  /**
   * 动态键对象（`Record<string, V>`），等价于 `rule.object().additional({ value })`
   * ```typescript
   * rule.record(rule.number());
   * rule.record({ id: rule.int() });
   * ```
   *
   * - 非严格模式：会尝试把 JSON 字符串解析成对象；`''` 视为缺省
   * - 严格模式：只接受对象；`''` 是已给出的值，按对象类型校验失败
   * 值规则不受影响；要连同值规则一起开启，用 `deepStrict()`。
   */
  record<V extends ValidatorToken>(
    value: V,
  ): ObjectValidator<
    { [K: string]: Validator.Infer<V> },
    undefined,
    NormalizeValidatorToken<V>
  > {
    return new ObjectValidator().additional({ value });
  }

  /**
   * 必须且只能匹配其中一个规则，如果匹配上多个则失败
   * ```typescript
   * rule.oneOf([rule.number(), rule.string()]);
   * ```
   *
   * 非严格模式下 `''` 视为缺省；严格模式下 `''` 是已给出的值。
   * 子规则不受影响；要连同子规则一起开启，用 `deepStrict()`。
   */
  oneOf<T extends ValidatorToken[], A extends ValidatorToken, B extends ValidatorToken>(
    rules: [rule1: A, rule2: B, ...others: T],
  ): OneOfValidator<
    | Validator.Infer<A>
    | Validator.Infer<B>
    | { [K in keyof T]: Validator.Infer<T[K]> }[number],
    [A, B, ...T]
  > {
    return new OneOfValidator(
      rules.map(toValidator) as [Validator<any>, ...Validator<any>[]],
    );
  }

  /**
   * 数据流
   *
   * 非严格模式下 `''` 视为缺省；严格模式下 `''` 是已给出的值。
   */
  stream() {
    return new StreamValidator();
  }

  /**
   * 非严格模式下，`''` 以及 trim 后为空的空白视为缺省；严格模式下它们是已给出的字符串。
   */
  string() {
    return new StringValidator();
  }

  /**
   * 非严格模式下，`''` 以及 trim 后为空的空白视为缺省；严格模式下它们是已给出的字符串。
   */
  ulid(): UlidValidator<string> {
    return new UlidValidator();
  }

  /**
   * 非严格模式下，`''` 以及 trim 后为空的空白视为缺省；严格模式下它们是已给出的字符串。
   */
  url(): UrlValidator<string> {
    return new UrlValidator();
  }

  /**
   * ```typescript
   * rule.uuid('v4');
   * rule.uuid(['v4', 'v5', 'v6']);
   * ```
   *
   * 非严格模式下，`''` 以及 trim 后为空的空白视为缺省；严格模式下它们是已给出的字符串。
   */
  uuid(): UuidValidator<string>;
  uuid(version: UuidValidator.Version): UuidValidator<string>;
  uuid(
    versions: [UuidValidator.Version, ...UuidValidator.Version[]],
  ): UuidValidator<string>;
  uuid(
    versions?:
      UuidValidator.Version | [UuidValidator.Version, ...UuidValidator.Version[]],
  ) {
    return new UuidValidator(toArray(versions || UuidValidator.versions));
  }
}

export const rule = new Rule();
