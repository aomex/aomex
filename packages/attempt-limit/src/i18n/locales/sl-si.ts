import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sl-si */
export default I18n.satisfies(zh).define({
  empty_key: 'key ne sme biti prazen',
  invalid_limit: 'limit mora biti pozitivno celo število, prejeto: {{limit}}',
  invalid_window: 'window.duration mora biti pozitivno trajanje, prejeto: {{duration}}',
  invalid_lockout: 'lockout mora biti pozitivno trajanje, prejeto: {{lockout}}',
  invalid_window_mode: 'window.mode mora biti fixed ali sliding, prejeto: {{mode}}',
  atomic_payload_invalid:
    'Atomski skript omejitve poskusov je vrnil rezultat, ki ga ni mogoče razčleniti',
});
