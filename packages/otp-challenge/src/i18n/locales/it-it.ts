import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** it-it */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper non può essere vuoto',
  empty_destination: 'destination non può essere vuoto',
  invalid_ttl: 'ttl deve essere una durata positiva, ricevuto: {{ttl}}',
  invalid_cooldown: 'cooldown deve essere una durata positiva, ricevuto: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts deve essere un intero positivo, ricevuto: {{maxAttempts}}',
  invalid_code_length:
    'codeLength deve essere un intero da 4 a 12, ricevuto: {{codeLength}}',
});
