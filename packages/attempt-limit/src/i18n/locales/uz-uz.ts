import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uz-uz */
export default I18n.satisfies(zh).define({
  empty_key: 'key bo‘sh bo‘lmasligi kerak',
  invalid_limit: 'limit musbat butun son bo‘lishi kerak, olindi: {{limit}}',
  invalid_window:
    'window.duration musbat davomiylik bo‘lishi kerak, olindi: {{duration}}',
  invalid_lockout: 'lockout musbat davomiylik bo‘lishi kerak, olindi: {{lockout}}',
  invalid_window_mode: 'window.mode fixed yoki sliding bo‘lishi kerak, olindi: {{mode}}',
  atomic_payload_invalid:
    'Urinish chegarasining atom skripti tahlil qilib bo‘lmaydigan natija qaytardi',
});
