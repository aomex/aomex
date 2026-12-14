import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

export const en = I18n.satisfies(zh).define({
  empty_pepper: 'pepper must not be empty',
  empty_destination: 'destination must not be empty',
  invalid_ttl: 'ttl must be a positive duration, got: {{ttl}}',
  invalid_cooldown: 'cooldown must be a positive duration, got: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts must be a positive integer, got: {{maxAttempts}}',
  invalid_code_length: 'codeLength must be an integer from 4 to 12, got: {{codeLength}}',
});
