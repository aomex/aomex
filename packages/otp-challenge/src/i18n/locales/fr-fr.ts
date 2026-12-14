import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fr-fr */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper ne doit pas être vide',
  empty_destination: 'destination ne doit pas être vide',
  invalid_ttl: 'ttl doit être une durée positive, reçu : {{ttl}}',
  invalid_cooldown: 'cooldown doit être une durée positive, reçu : {{cooldown}}',
  invalid_max_attempts: 'maxAttempts doit être un entier positif, reçu : {{maxAttempts}}',
  invalid_code_length: 'codeLength doit être un entier de 4 à 12, reçu : {{codeLength}}',
});
