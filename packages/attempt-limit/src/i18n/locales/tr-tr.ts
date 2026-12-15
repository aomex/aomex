import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tr-tr */
export default I18n.satisfies(zh).define({
  empty_key: 'key boş olamaz',
  invalid_limit: 'limit pozitif bir tam sayı olmalıdır, alınan: {{limit}}',
  invalid_window: 'window.duration pozitif bir süre olmalıdır, alınan: {{duration}}',
  invalid_lockout: 'lockout pozitif bir süre olmalıdır, alınan: {{lockout}}',
  invalid_window_mode: 'window.mode fixed veya sliding olmalıdır, alınan: {{mode}}',
  atomic_payload_invalid:
    'Deneme sınırının atomik betiği ayrıştırılamayan bir sonuç döndürdü',
});
