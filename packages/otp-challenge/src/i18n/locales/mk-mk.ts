import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mk-mk */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper не може да биде празен',
  empty_destination: 'destination не може да биде празен',
  invalid_ttl: 'ttl мора да биде позитивно времетраење, примено: {{ttl}}',
  invalid_cooldown: 'cooldown мора да биде позитивно времетраење, примено: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts мора да биде позитивен цел број, примено: {{maxAttempts}}',
  invalid_code_length:
    'codeLength мора да биде цел број од 4 до 12, примено: {{codeLength}}',
});
