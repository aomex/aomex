import { ValidateResult, Validator } from '../base';

/**
 * `allOf` / `anyOf` / `oneOf` 的共用空值处理。
 * 不对外导出：只给这三个组合器复用。
 */
export abstract class CombinatorValidator<T = never> extends Validator<T> {
  declare protected config: Validator.Options<T> & {
    validators: Validator<any>[];
  };

  /**
   * 自身 optional / default 时，按普通规则处理空值：
   * `undefined`、`null` 会先走「没填」分支；非严格模式下 `''` 也一样。
   * 仍为必填时不在这里拦截，交给子验证器，让子规则自己决定这些值算不算没填。
   *
   * 这里把非严格模式下的 `''` 与 `null` 标成空，只表示后面可以按「没填」回退；
   * 子规则有没有真把它们当成没填，要等 `validate` 先跑完子规则才能确定。
   */
  protected override isEmpty(value: any): boolean {
    if (this.config.required) return false;
    return super.isEmpty(value);
  }

  /**
   * 判断组合器是否应把该值当成「调用方没有给出有效值」。
   *
   * 只有每一条子规则都这么认为时，组合器才能这么认为。
   * 只要有一条子规则把该值当成有值，例如字符串 `allowEmptyString()` 或严格模式接受 `''`、
   * `nullable()` 接受 `null`、对象 / 数组认为 `''` 不是缺省，组合器就不能再把它当成没填。
   *
   * 必填组合器的 `isEmpty()` 恒为 false，所以这里必须问子规则，不能看自己的 `isEmpty()`。
   */
  protected override isAbsentForCombinator(value: any): boolean {
    return this.nested().every((validator) => validator['isAbsentForCombinator'](value));
  }

  /**
   * optional / default 时，`undefined` 仍直接按「没填」处理。
   * `''` 与自身未 nullable 的 `null` 先交给子验证器：
   * - 子规则接受：保留结果，例如 `allowEmptyString()`、严格模式下的字符串、`literal('')`、`nullable()`
   * - 子规则拒绝，且所有子规则都认为这是没填：再按 optional 收成 `undefined`，或改用 default
   * - 子规则拒绝，但已有子规则把该值当成有值：把失败原样返回，不能当成没填吞掉
   */
  protected override async validate(
    value: any,
    key: string = '',
    label: string = '',
  ): Promise<ValidateResult.Any<any>> {
    if (
      !this.config.required &&
      (value === '' || (value === null && !this.config.nullable))
    ) {
      const result = await this.validateValue(value, key, label);
      if (ValidateResult.noError(result)) {
        return this.acceptValidated(result.data, label);
      }
      // 已有子规则把该值当成有值，失败就是校验失败，不能再按没填回退
      if (!this.isAbsentForCombinator(value)) return result;
    }
    return super.validate(value, key, label);
  }

  protected override propagateStrict(is: boolean): void {
    this.config.validators = this.nested().map((child) => child.deepStrict(is));
  }
}
