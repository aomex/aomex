import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hr-hr */
export default I18n.satisfies(zh).define({
  empty_key: 'key ne smije biti prazan',
  invalid_limit: 'limit mora biti pozitivan cijeli broj, primljeno: {{limit}}',
  invalid_amount:
    'amount mora biti pozitivan cijeli broj koji ne premašuje limit, primljeno: {{amount}}',
  invalid_window: 'window.duration mora biti pozitivno trajanje, primljeno: {{duration}}',
  invalid_time_zone:
    'window.timeZone nije važeća IANA vremenska zona, primljeno: {{timeZone}}',
  atomic_payload_invalid:
    'Atomski skript kvote vratio je rezultat koji se ne može raščlaniti',
});
