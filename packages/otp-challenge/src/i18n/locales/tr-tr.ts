import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tr-tr */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper boş olamaz',
  empty_destination: 'destination boş olamaz',
  invalid_ttl: 'ttl pozitif bir süre olmalıdır, alınan: {{ttl}}',
  invalid_cooldown: 'cooldown pozitif bir süre olmalıdır, alınan: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts pozitif bir tam sayı olmalıdır, alınan: {{maxAttempts}}',
  invalid_code_length:
    'codeLength 4–12 arası bir tam sayı olmalıdır, alınan: {{codeLength}}',
});
