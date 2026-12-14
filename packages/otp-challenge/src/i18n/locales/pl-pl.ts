import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pl-pl */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper nie może być pusty',
  empty_destination: 'destination nie może być pusty',
  invalid_ttl: 'ttl musi być dodatnim czasem trwania, otrzymano: {{ttl}}',
  invalid_cooldown: 'cooldown musi być dodatnim czasem trwania, otrzymano: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts musi być dodatnią liczbą całkowitą, otrzymano: {{maxAttempts}}',
  invalid_code_length:
    'codeLength musi być liczbą całkowitą od 4 do 12, otrzymano: {{codeLength}}',
});
