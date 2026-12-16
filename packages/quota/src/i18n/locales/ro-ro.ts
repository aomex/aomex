import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ro-ro */
export default I18n.satisfies(zh).define({
  empty_key: 'key nu poate fi gol',
  invalid_limit: 'limit trebuie să fie un întreg pozitiv, primit: {{limit}}',
  invalid_amount:
    'amount trebuie să fie un întreg pozitiv care nu depășește limit, primit: {{amount}}',
  invalid_window:
    'window.duration trebuie să fie o durată pozitivă, primit: {{duration}}',
  invalid_time_zone:
    'window.timeZone nu este un fus orar IANA valid, primit: {{timeZone}}',
  atomic_payload_invalid:
    'Scriptul atomic al cotei a returnat un rezultat care nu poate fi analizat',
});
