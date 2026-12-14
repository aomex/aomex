import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sr-rs */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper ne sme biti prazan',
  empty_destination: 'destination ne sme biti prazan',
  invalid_ttl: 'ttl mora biti pozitivno trajanje, primljeno: {{ttl}}',
  invalid_cooldown: 'cooldown mora biti pozitivno trajanje, primljeno: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts mora biti pozitivan ceo broj, primljeno: {{maxAttempts}}',
  invalid_code_length:
    'codeLength mora biti ceo broj od 4 do 12, primljeno: {{codeLength}}',
});
