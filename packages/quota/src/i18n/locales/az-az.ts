import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** az-az */
export default I18n.satisfies(zh).define({
  empty_key: 'key boş ola bilməz',
  invalid_limit: 'limit müsbət tam ədəd olmalıdır, alınan: {{limit}}',
  invalid_amount:
    'amount limit-dən böyük olmayan müsbət tam ədəd olmalıdır, alınan: {{amount}}',
  invalid_window: 'window.duration müsbət müddət olmalıdır, alınan: {{duration}}',
  invalid_time_zone:
    'window.timeZone etibarlı IANA saat qurşağı deyil, alınan: {{timeZone}}',
  atomic_payload_invalid: 'Kvota atom skripti təhlil edilə bilməyən nəticə qaytardı',
});
