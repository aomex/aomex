import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sr-rs */
export default I18n.satisfies(zh).define({
  empty_key: 'key ne sme biti prazan',
  invalid_limit: 'limit mora biti pozitivan ceo broj, primljeno: {{limit}}',
  invalid_amount:
    'amount mora biti pozitivan ceo broj koji ne premašuje limit, primljeno: {{amount}}',
  invalid_window: 'window.duration mora biti pozitivno trajanje, primljeno: {{duration}}',
  invalid_time_zone:
    'window.timeZone nije važeća IANA vremenska zona, primljeno: {{timeZone}}',
  atomic_payload_invalid:
    'Atomski skript kvote vratio je rezultat koji se ne može raščlaniti',
});
