import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** et-ee */
export default I18n.satisfies(zh).define({
  empty_key: 'key ei tohi olla tühi',
  invalid_limit: 'limit peab olema positiivne täisarv, saadi: {{limit}}',
  invalid_window: 'window.duration peab olema positiivne kestus, saadi: {{duration}}',
  invalid_lockout: 'lockout peab olema positiivne kestus, saadi: {{lockout}}',
  invalid_window_mode: 'window.mode peab olema fixed või sliding, saadi: {{mode}}',
  atomic_payload_invalid:
    'Katsete piiramise aatomskript tagastas tulemuse, mida ei saa sõeluda',
});
