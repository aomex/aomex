import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** id-id */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper tidak boleh kosong',
  empty_destination: 'destination tidak boleh kosong',
  invalid_ttl: 'ttl harus berupa durasi positif, diterima: {{ttl}}',
  invalid_cooldown: 'cooldown harus berupa durasi positif, diterima: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts harus berupa bilangan bulat positif, diterima: {{maxAttempts}}',
  invalid_code_length:
    'codeLength harus berupa bilangan bulat 4–12, diterima: {{codeLength}}',
});
