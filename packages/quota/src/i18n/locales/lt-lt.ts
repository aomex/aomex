import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lt-lt */
export default I18n.satisfies(zh).define({
  empty_key: 'key negali būti tuščias',
  invalid_limit: 'limit turi būti teigiamas sveikasis skaičius, gauta: {{limit}}',
  invalid_amount:
    'amount turi būti teigiamas sveikasis skaičius, neviršijantis limit, gauta: {{amount}}',
  invalid_window: 'window.duration turi būti teigiama trukmė, gauta: {{duration}}',
  invalid_time_zone:
    'window.timeZone nėra galiojanti IANA laiko juosta, gauta: {{timeZone}}',
  atomic_payload_invalid:
    'Kvotos atominis scenarijus grąžino rezultatą, kurio negalima išanalizuoti',
});
