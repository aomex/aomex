import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sv-se */
export default I18n.satisfies(zh).define({
  empty_key: 'key får inte vara tom',
  invalid_limit: 'limit måste vara ett positivt heltal, mottaget: {{limit}}',
  invalid_amount:
    'amount måste vara ett positivt heltal som inte överstiger limit, mottaget: {{amount}}',
  invalid_window:
    'window.duration måste vara en positiv varaktighet, mottaget: {{duration}}',
  invalid_time_zone:
    'window.timeZone är inte en giltig IANA-tidszon, mottaget: {{timeZone}}',
  atomic_payload_invalid:
    'Kvotens atomära skript returnerade ett resultat som inte kan tolkas',
});
