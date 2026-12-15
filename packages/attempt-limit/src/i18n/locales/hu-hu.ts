import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hu-hu */
export default I18n.satisfies(zh).define({
  empty_key: 'a key nem lehet üres',
  invalid_limit: 'a limitnek pozitív egésznek kell lennie, kapott: {{limit}}',
  invalid_window:
    'a window.durationnek pozitív időtartamnak kell lennie, kapott: {{duration}}',
  invalid_lockout: 'a lockoutnak pozitív időtartamnak kell lennie, kapott: {{lockout}}',
  invalid_window_mode:
    'a window.modenak fixed vagy sliding kell lennie, kapott: {{mode}}',
  atomic_payload_invalid:
    'A próbálkozáskorlátozás atomi szkriptje nem értelmezhető eredményt adott vissza',
});
