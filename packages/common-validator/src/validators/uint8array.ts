import { Buffer } from 'node:buffer';
import { types } from 'node:util';
import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator } from '../base';

export declare namespace Uint8ArrayValidator {
  export interface Options<T = Uint8Array> extends Validator.Options<T> {}
}

// 每个字节对应两个十六进制位；奇数长度会被 Buffer.from(..., 'hex') 静默截断
const hexReg = /^(?:0x)?(?:[0-9a-f]{2})+$/i;
const base64Reg = /^([a-z0-9+/]{4})*([a-z0-9+/]{3}=|[a-z0-9+/]{2}==)?$/i;

export class Uint8ArrayValidator<T = Uint8Array> extends Validator<T> {
  declare protected config: Uint8ArrayValidator.Options<T>;

  /**
   * 开启严格模式后：
   * - 只接受 `Uint8Array`，不再从 hex / base64 字符串还原
   */
  declare public strict: (is?: boolean) => this;
  declare public optional: () => Uint8ArrayValidator<T | Validator.TOptional>;
  declare public required: () => Uint8ArrayValidator<Exclude<T, Validator.TOptional>>;
  declare public nullable: () => Uint8ArrayValidator<T | null>;
  declare public default: (
    bytes: Uint8Array,
  ) => Uint8ArrayValidator<T | Validator.TDefault>;

  protected validateValue(
    value: any,
    _key: string,
    label: string,
  ): ValidateResult.Any<Uint8Array> {
    // Buffer 是 Uint8Array 子类；跨 realm 的视图用 Node 内置判断
    if (types.isUint8Array(value)) {
      return ValidateResult.accept(value);
    }

    if (!this.config.strict && typeof value === 'string') {
      const bytes = this.fromEncodedString(value);
      if (bytes) return ValidateResult.accept(bytes);
    }

    return ValidateResult.deny(
      i18n.t('validator.uint8array.must_be_uint8array', { label }),
    );
  }

  /**
   * 非严格模式下从字符串还原：先按 hex（可带 `0x`），对不上再按 base64。
   */
  protected fromEncodedString(value: string): Uint8Array | undefined {
    if (hexReg.test(value)) {
      return new Uint8Array(Buffer.from(value.replace(/^0x/i, ''), 'hex'));
    }
    if (base64Reg.test(value)) {
      return new Uint8Array(Buffer.from(value, 'base64'));
    }
    return undefined;
  }

  declare protected copy: () => this;

  protected override toDocument(): OpenAPI.SchemaObject {
    const defaultValue: Uint8Array | undefined = this.getDefaultValue(
      this.config.defaultValue,
    );

    return {
      type: 'string',
      format: 'byte',
      // JSON 无法处理二进制类型
      default: defaultValue && Buffer.from(defaultValue).toString('base64'),
    };
  }
}
