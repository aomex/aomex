import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator, type TransformedValidator } from '../base';

export declare namespace BufferValidator {
  export interface Options<T = Buffer> extends Validator.Options<T> {
    fromEncodings?: Encodings[];
  }

  export type Encodings = 'base64' | 'hex';
}

// 每个字节对应两个十六进制位；奇数长度会被 Buffer.from(..., 'hex') 静默截断
const hexReg = /^(?:0x)?(?:[0-9a-f]{2})+$/i;
const base64Reg = /^([a-z0-9+/]{4})*([a-z0-9+/]{3}=|[a-z0-9+/]{2}==)?$/i;

export class BufferValidator<T = Buffer> extends Validator<T> {
  declare protected config: BufferValidator.Options<T>;

  declare public docs: (
    docs: Validator.PartialOpenAPISchema,
    mode?: Validator.DocumentMergeMode,
  ) => this;
  declare public optional: () => BufferValidator<T | Validator.TOptional>;
  declare public required: () => BufferValidator<Exclude<T, Validator.TOptional>>;
  declare public nullable: () => BufferValidator<T | null>;
  declare public default: (buffer: Buffer) => BufferValidator<T | Validator.TDefault>;
  declare public transform: <T1>(
    fn: Validator.TransformFn<T, T1>,
  ) => TransformedValidator<T1>;
  declare public refine: (
    check: Validator.RefineCheck<T>,
    message?: Validator.RefineMessage<T>,
  ) => BufferValidator<T>;

  /**
   * 尝试从其他类型恢复为buffer类型：
   *
   * - `hex` 从十六进制字符串恢复
   * - `base64` 从base64字符串恢复
   */
  parseFrom(...encodings: BufferValidator.Encodings[]): this {
    const validator = this.copy();
    validator.config.fromEncodings = [...new Set(encodings)];
    return validator;
  }

  protected validateValue(
    value: any,
    _key: string,
    label: string,
  ): ValidateResult.Any<Buffer> {
    const { fromEncodings = [] } = this.config;
    let buffer: Buffer | undefined;

    if (!Buffer.isBuffer(value)) {
      loop: for (const encoding of fromEncodings) {
        switch (encoding) {
          case 'hex':
            if (typeof value === 'string' && hexReg.test(value)) {
              try {
                buffer = Buffer.from(value.replace(/^0x/i, ''), 'hex');
                break loop;
              } catch {}
            }
            break;
          case 'base64':
            if (typeof value === 'string' && base64Reg.test(value)) {
              try {
                buffer = Buffer.from(value, 'base64');
                break loop;
              } catch {}
            }
        }
      }
    } else {
      buffer = value;
    }

    if (!buffer) {
      return ValidateResult.deny(i18n.t('validator.buffer.must_be_buffer', { label }));
    }

    return ValidateResult.accept(buffer);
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
