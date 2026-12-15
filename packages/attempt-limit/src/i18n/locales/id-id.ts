import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** id-id */
export default I18n.satisfies(zh).define({
  empty_key: 'key tidak boleh kosong',
  invalid_limit: 'limit harus berupa bilangan bulat positif, diterima: {{limit}}',
  invalid_window: 'window.duration harus berupa durasi positif, diterima: {{duration}}',
  invalid_lockout: 'lockout harus berupa durasi positif, diterima: {{lockout}}',
  invalid_window_mode: 'window.mode harus fixed atau sliding, diterima: {{mode}}',
  atomic_payload_invalid:
    'Skrip atomik pembatasan percobaan mengembalikan hasil yang tidak dapat diurai',
});
