import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nb-no */
export default I18n.satisfies(zh).define({
  empty_key: 'key kan ikke være tom',
  invalid_limit: 'limit må være et positivt heltall, mottatt: {{limit}}',
  invalid_window: 'window.duration må være en positiv varighet, mottatt: {{duration}}',
  invalid_lockout: 'lockout må være en positiv varighet, mottatt: {{lockout}}',
  invalid_window_mode: 'window.mode må være fixed eller sliding, mottatt: {{mode}}',
  atomic_payload_invalid:
    'Atomskriptet for forsøksgrensen returnerte et resultat som ikke kan tolkes',
});
