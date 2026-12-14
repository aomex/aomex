import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lt-lt */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper negali būti tuščias',
  empty_destination: 'destination negali būti tuščias',
  invalid_ttl: 'ttl turi būti teigiama trukmė, gauta: {{ttl}}',
  invalid_cooldown: 'cooldown turi būti teigiama trukmė, gauta: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts turi būti teigiamas sveikasis skaičius, gauta: {{maxAttempts}}',
  invalid_code_length:
    'codeLength turi būti sveikasis skaičius nuo 4 iki 12, gauta: {{codeLength}}',
});
