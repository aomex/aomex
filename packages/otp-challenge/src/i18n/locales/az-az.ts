import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** az-az */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper boş ola bilməz',
  empty_destination: 'destination boş ola bilməz',
  invalid_ttl: 'ttl müsbət müddət olmalıdır, alındı: {{ttl}}',
  invalid_cooldown: 'cooldown müsbət müddət olmalıdır, alındı: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts müsbət tam ədəd olmalıdır, alındı: {{maxAttempts}}',
  invalid_code_length: 'codeLength 4–12 arası tam ədəd olmalıdır, alındı: {{codeLength}}',
});
