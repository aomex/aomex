import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nl-nl */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper mag niet leeg zijn',
  empty_destination: 'destination mag niet leeg zijn',
  invalid_ttl: 'ttl moet een positieve duur zijn, ontvangen: {{ttl}}',
  invalid_cooldown: 'cooldown moet een positieve duur zijn, ontvangen: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts moet een positief geheel getal zijn, ontvangen: {{maxAttempts}}',
  invalid_code_length:
    'codeLength moet een geheel getal tussen 4 en 12 zijn, ontvangen: {{codeLength}}',
});
