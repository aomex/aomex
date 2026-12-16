import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uz-uz */
export default I18n.satisfies(zh).define({
  empty_key: 'key bo‘sh bo‘lmasligi kerak',
  invalid_limit: 'limit musbat butun son bo‘lishi kerak, qabul qilindi: {{limit}}',
  invalid_amount:
    'amount limit dan oshmaydigan musbat butun son bo‘lishi kerak, qabul qilindi: {{amount}}',
  invalid_window:
    'window.duration musbat muddat bo‘lishi kerak, qabul qilindi: {{duration}}',
  invalid_time_zone:
    'window.timeZone yaroqli IANA vaqt mintaqasi emas, qabul qilindi: {{timeZone}}',
  atomic_payload_invalid: 'Kvota atom skripti tahlil qilib bo‘lmaydigan natija qaytardi',
});
