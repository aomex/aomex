import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hr-hr */
export default I18n.satisfies(zh).define({
  empty_key: 'key ne smije biti prazan',
  invalid_limit: 'limit mora biti pozitivan cijeli broj, primljeno: {{limit}}',
  invalid_window: 'window.duration mora biti pozitivno trajanje, primljeno: {{duration}}',
  invalid_lockout: 'lockout mora biti pozitivno trajanje, primljeno: {{lockout}}',
  invalid_window_mode: 'window.mode mora biti fixed ili sliding, primljeno: {{mode}}',
  atomic_payload_invalid:
    'Atomski skript ograničenja pokušaja vratio je rezultat koji se ne može raščlaniti',
});
