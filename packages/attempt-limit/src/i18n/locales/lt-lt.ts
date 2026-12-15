import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lt-lt */
export default I18n.satisfies(zh).define({
  empty_key: 'key negali būti tuščias',
  invalid_limit: 'limit turi būti teigiamas sveikasis skaičius, gauta: {{limit}}',
  invalid_window: 'window.duration turi būti teigiama trukmė, gauta: {{duration}}',
  invalid_lockout: 'lockout turi būti teigiama trukmė, gauta: {{lockout}}',
  invalid_window_mode: 'window.mode turi būti fixed arba sliding, gauta: {{mode}}',
  atomic_payload_invalid:
    'Bandymų ribojimo atominis scenarijus grąžino rezultatą, kurio negalima išanalizuoti',
});
