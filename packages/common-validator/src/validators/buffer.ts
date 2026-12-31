import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator } from '../base';

export declare namespace BufferValidator {
  export interface Options<T = Buffer> extends Validator.Options<T> {}
}

// 每个字节对应两个十六进制位；奇数长度会被 Buffer.from(..., 'hex') 静默截断
const hexReg = /^(?:0x)?(?:[0-9a-f]{2})+$/i;
const base64Reg = /^([a-z0-9+/]{4})*([a-z0-9+/]{3}=|[a-z0-9+/]{2}==)?$/i;

export class BufferValidator<T = Buffer> extends Validator<T> {
  declare protected config: BufferValidator.Options<T>;

  /**
   * 开启严格模式后：
   * - 只接受 `Buffer`，不再从 hex / base64 字符串还原
   */
  declare public strict: (is?: boolean) => this;
  declare public optional: () => BufferValidator<T | Validator.TOptional>;
  declare public required: () => BufferValidator<Exclude<T, Validator.TOptional>>;
  declare public nullable: () => BufferValidator<T | null>;
  declare public default: (buffer: Buffer) => BufferValidator<T | Validator.TDefault>;

  protected validateValue(
    value: any,
    _key: string,
    label: string,
  ): ValidateResult.Any<Buffer> {
    if (Buffer.isBuffer(value)) {
      return ValidateResult.accept(value);
    }

    if (!this.config.strict && typeof value === 'string') {
      const buffer = this.fromEncodedString(value);
      if (buffer) return ValidateResult.accept(buffer);
    }

    return ValidateResult.deny(i18n.t('validator.buffer.must_be_buffer', { label }));
  }

  /**
   * 非严格模式下从字符串还原：先按 hex（可带 `0x`），对不上再按 base64。
   */
  protected fromEncodedString(value: string): Buffer | undefined {
    if (hexReg.test(value)) {
      return Buffer.from(value.replace(/^0x/i, ''), 'hex');
    }
    if (base64Reg.test(value)) {
      return Buffer.from(value, 'base64');
    }
    return undefined;
  }

  declare protected copy: () => this;

  protected override toDocument(): OpenAPI.SchemaObject {
    const defaultValue: Buffer | undefined = this.getDefaultValue(
      this.config.defaultValue,
    );

    return {
      type: 'string',
      format: 'byte',
      // JSON 无法处理buffer类型
      default: defaultValue && defaultValue.toString('base64'),
    };
  }
}
