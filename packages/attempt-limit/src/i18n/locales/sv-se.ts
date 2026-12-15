import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sv-se */
export default I18n.satisfies(zh).define({
  empty_key: 'key får inte vara tom',
  invalid_limit: 'limit måste vara ett positivt heltal, mottaget: {{limit}}',
  invalid_window:
    'window.duration måste vara en positiv varaktighet, mottaget: {{duration}}',
  invalid_lockout: 'lockout måste vara en positiv varaktighet, mottaget: {{lockout}}',
  invalid_window_mode: 'window.mode måste vara fixed eller sliding, mottaget: {{mode}}',
  atomic_payload_invalid:
    'Atomskriptet för försöksgränsen returnerade ett resultat som inte kan tolkas',
});
