import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** de-de */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper darf nicht leer sein',
  empty_destination: 'destination darf nicht leer sein',
  invalid_ttl: 'ttl muss eine positive Dauer sein, erhalten: {{ttl}}',
  invalid_cooldown: 'cooldown muss eine positive Dauer sein, erhalten: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts muss eine positive Ganzzahl sein, erhalten: {{maxAttempts}}',
  invalid_code_length:
    'codeLength muss eine Ganzzahl von 4 bis 12 sein, erhalten: {{codeLength}}',
});
