import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** it-it */
export default I18n.satisfies(zh).define({
  empty_key: 'key non deve essere vuoto',
  invalid_limit: 'limit deve essere un intero positivo, ricevuto: {{limit}}',
  invalid_amount:
    'amount deve essere un intero positivo non superiore a limit, ricevuto: {{amount}}',
  invalid_window:
    'window.duration deve essere una durata positiva, ricevuto: {{duration}}',
  invalid_time_zone:
    'window.timeZone non è un fuso orario IANA valido, ricevuto: {{timeZone}}',
  atomic_payload_invalid:
    'Lo script atomico della quota ha restituito un risultato non analizzabile',
});
