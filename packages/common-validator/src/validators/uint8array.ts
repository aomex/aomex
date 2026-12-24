import { types } from 'node:util';
import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator, type TransformedValidator } from '../base';

export declare namespace Uint8ArrayValidator {
  export interface Options<T = Uint8Array> extends Validator.Options<T> {
    fromEncodings?: Encodings[];
  }

  export type Encodings = 'base64' | 'hex';
}

// 每个字节对应两个十六进制位；奇数长度会被 Buffer.from(..., 'hex') 静默截断
const hexReg = /^(?:0x)?(?:[0-9a-f]{2})+$/i;
const base64Reg = /^([a-z0-9+/]{4})*([a-z0-9+/]{3}=|[a-z0-9+/]{2}==)?$/i;

export class Uint8ArrayValidator<T = Uint8Array> extends Validator<T> {
  declare protected config: Uint8ArrayValidator.Options<T>;

  declare public docs: (
    docs: Validator.PartialOpenAPISchema,
    mode?: Validator.DocumentMergeMode,
  ) => this;
  declare public optional: () => Uint8ArrayValidator<T | Validator.TOptional>;
  declare public required: () => Uint8ArrayValidator<Exclude<T, Validator.TOptional>>;
  declare public nullable: () => Uint8ArrayValidator<T | null>;
  declare public default: (
    bytes: Uint8Array,
  ) => Uint8ArrayValidator<T | Validator.TDefault>;
  declare public transform: <T1>(
    fn: Validator.TransformFn<T, T1>,
  ) => TransformedValidator<T1>;
  declare public refine: (
    check: Validator.RefineCheck<T>,
    message?: Validator.RefineMessage<T>,
  ) => Uint8ArrayValidator<T>;

  /**
   * 尝试从其他类型恢复为 Uint8Array：
   *
   * - `hex` 从十六进制字符串恢复
   * - `base64` 从base64字符串恢复
   */
  parseFrom(...encodings: Uint8ArrayValidator.Encodings[]): this {
    const validator = this.copy();
    validator.config.fromEncodings = [...new Set(encodings)];
    return validator;
  }

  protected validateValue(
    value: any,
    _key: string,
    label: string,
  ): ValidateResult.Any<Uint8Array> {
    // Buffer 是 Uint8Array 子类；跨 realm 的视图用 Node 内置判断
    if (types.isUint8Array(value)) {
      return ValidateResult.accept(value);
    }

    const { fromEncodings = [] } = this.config;
    let bytes: Uint8Array | undefined;
    loop: for (const encoding of fromEncodings) {
      switch (encoding) {
        case 'hex':
          if (typeof value === 'string' && hexReg.test(value)) {
            try {
              bytes = new Uint8Array(Buffer.from(value.replace(/^0x/i, ''), 'hex'));
              break loop;
            } catch {}
          }
          break;
        case 'base64':
          if (typeof value === 'string' && base64Reg.test(value)) {
            try {
              bytes = new Uint8Array(Buffer.from(value, 'base64'));
              break loop;
            } catch {}
          }
      }
    }

    if (!bytes) {
      return ValidateResult.deny(
        i18n.t('validator.uint8array.must_be_uint8array', { label }),
      );
    }

    return ValidateResult.accept(bytes);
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
