import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ms-my */
export default I18n.satisfies(zh).define({
  empty_key: 'key tidak boleh kosong',
  invalid_limit: 'limit mesti integer positif, diterima: {{limit}}',
  invalid_window: 'window.duration mesti tempoh positif, diterima: {{duration}}',
  invalid_lockout: 'lockout mesti tempoh positif, diterima: {{lockout}}',
  invalid_window_mode: 'window.mode mesti fixed atau sliding, diterima: {{mode}}',
  atomic_payload_invalid:
    'Skrip atom had percubaan memulangkan hasil yang tidak dapat dihuraikan',
});
