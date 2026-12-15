import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** da-dk */
export default I18n.satisfies(zh).define({
  empty_key: 'key må ikke være tom',
  invalid_limit: 'limit skal være et positivt heltal, modtaget: {{limit}}',
  invalid_window: 'window.duration skal være en positiv varighed, modtaget: {{duration}}',
  invalid_lockout: 'lockout skal være en positiv varighed, modtaget: {{lockout}}',
  invalid_window_mode: 'window.mode skal være fixed eller sliding, modtaget: {{mode}}',
  atomic_payload_invalid:
    'Det atomare script til forsøgsbegrænsning returnerede et resultat, der ikke kan fortolkes',
});
