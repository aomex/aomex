import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bg-bg */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper не може да бъде празен',
  empty_destination: 'destination не може да бъде празен',
  invalid_ttl: 'ttl трябва да е положителна продължителност, получено: {{ttl}}',
  invalid_cooldown:
    'cooldown трябва да е положителна продължителност, получено: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts трябва да е положително цяло число, получено: {{maxAttempts}}',
  invalid_code_length:
    'codeLength трябва да е цяло число от 4 до 12, получено: {{codeLength}}',
});
