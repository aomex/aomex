import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** is-is */
export default I18n.satisfies(zh).define({
  empty_key: 'key má ekki vera autt',
  invalid_limit: 'limit verður að vera jákvæð heiltala, móttekið: {{limit}}',
  invalid_amount:
    'amount verður að vera jákvæð heiltala sem fer ekki yfir limit, móttekið: {{amount}}',
  invalid_window:
    'window.duration verður að vera jákvæð tímalengd, móttekið: {{duration}}',
  invalid_time_zone:
    'window.timeZone er ekki gilt IANA tímabelti, móttekið: {{timeZone}}',
  atomic_payload_invalid:
    'Atómskrift kvótans skilaði niðurstöðu sem ekki er hægt að þátta',
});
