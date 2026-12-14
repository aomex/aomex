import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ms-my */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper tidak boleh kosong',
  empty_destination: 'destination tidak boleh kosong',
  invalid_ttl: 'ttl mesti tempoh positif, diterima: {{ttl}}',
  invalid_cooldown: 'cooldown mesti tempoh positif, diterima: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts mesti integer positif, diterima: {{maxAttempts}}',
  invalid_code_length: 'codeLength mesti integer antara 4–12, diterima: {{codeLength}}',
});
