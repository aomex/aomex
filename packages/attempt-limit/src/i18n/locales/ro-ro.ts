import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ro-ro */
export default I18n.satisfies(zh).define({
  empty_key: 'key nu poate fi gol',
  invalid_limit: 'limit trebuie să fie un întreg pozitiv, primit: {{limit}}',
  invalid_window:
    'window.duration trebuie să fie o durată pozitivă, primit: {{duration}}',
  invalid_lockout: 'lockout trebuie să fie o durată pozitivă, primit: {{lockout}}',
  invalid_window_mode: 'window.mode trebuie să fie fixed sau sliding, primit: {{mode}}',
  atomic_payload_invalid:
    'Scriptul atomic al limitei de încercări a returnat un rezultat care nu poate fi analizat',
});
