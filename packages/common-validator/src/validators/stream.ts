import stream from 'node:stream';
import { i18n } from '../i18n';
import type { OpenAPI } from '@aomex/internal-tools';
import { ValidateResult, Validator } from '../base';

export declare namespace StreamValidator {
  export interface Options<T = stream.Stream> extends Validator.Options<T> {}
}

export class StreamValidator<T = stream.Stream> extends Validator<T> {
  declare protected config: StreamValidator.Options<T>;

  declare public optional: () => StreamValidator<T | Validator.TOptional>;
  declare public required: () => StreamValidator<Exclude<T, Validator.TOptional>>;
  declare public nullable: () => StreamValidator<T | null>;

  protected validateValue(
    value: stream.Stream,
    _key: string,
    label: string,
  ): ValidateResult.Any<stream.Stream> {
    if (!(value instanceof stream.Stream)) {
      return ValidateResult.deny(i18n.t('validator.stream.must_be_stream', { label }));
    }

    return ValidateResult.accept(value);
  }

  declare protected copy: () => this;

  protected override toDocument(): OpenAPI.SchemaObject {
    return {
      type: 'string',
      format: 'binary',
    };
  }
}
