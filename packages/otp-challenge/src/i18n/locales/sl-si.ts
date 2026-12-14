import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sl-si */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper ne sme biti prazen',
  empty_destination: 'destination ne sme biti prazen',
  invalid_ttl: 'ttl mora biti pozitivno trajanje, prejeto: {{ttl}}',
  invalid_cooldown: 'cooldown mora biti pozitivno trajanje, prejeto: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts mora biti pozitivno celo število, prejeto: {{maxAttempts}}',
  invalid_code_length:
    'codeLength mora biti celo število od 4 do 12, prejeto: {{codeLength}}',
});
