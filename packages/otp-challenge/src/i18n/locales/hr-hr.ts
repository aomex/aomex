import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hr-hr */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper ne smije biti prazan',
  empty_destination: 'destination ne smije biti prazan',
  invalid_ttl: 'ttl mora biti pozitivno trajanje, primljeno: {{ttl}}',
  invalid_cooldown: 'cooldown mora biti pozitivno trajanje, primljeno: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts mora biti pozitivan cijeli broj, primljeno: {{maxAttempts}}',
  invalid_code_length:
    'codeLength mora biti cijeli broj od 4 do 12, primljeno: {{codeLength}}',
});
