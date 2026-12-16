import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tr-tr */
export default I18n.satisfies(zh).define({
  empty_key: 'key boş olamaz',
  invalid_limit: 'limit pozitif bir tam sayı olmalıdır, alınan: {{limit}}',
  invalid_amount:
    'amount, limit değerini aşmayan pozitif bir tam sayı olmalıdır, alınan: {{amount}}',
  invalid_window: 'window.duration pozitif bir süre olmalıdır, alınan: {{duration}}',
  invalid_time_zone:
    'window.timeZone geçerli bir IANA saat dilimi değil, alınan: {{timeZone}}',
  atomic_payload_invalid: 'Kota atomik betiği ayrıştırılamayan bir sonuç döndürdü',
});
