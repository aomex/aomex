import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** is-is */
export default I18n.satisfies(zh).define({
  empty_key: 'key má ekki vera autt',
  invalid_limit: 'limit verður að vera jákvæð heiltala, móttekið: {{limit}}',
  invalid_window:
    'window.duration verður að vera jákvæð tímalengd, móttekið: {{duration}}',
  invalid_lockout: 'lockout verður að vera jákvæð tímalengd, móttekið: {{lockout}}',
  invalid_window_mode: 'window.mode verður að vera fixed eða sliding, móttekið: {{mode}}',
  atomic_payload_invalid:
    'Atómskript tilraunatakmörkunar skilaði niðurstöðu sem ekki er hægt að þátta',
});
