import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pl-pl */
export default I18n.satisfies(zh).define({
  empty_key: 'key nie może być pusty',
  invalid_limit: 'limit musi być dodatnią liczbą całkowitą, otrzymano: {{limit}}',
  invalid_amount:
    'amount musi być dodatnią liczbą całkowitą nie większą niż limit, otrzymano: {{amount}}',
  invalid_window:
    'window.duration musi być dodatnim czasem trwania, otrzymano: {{duration}}',
  invalid_time_zone:
    'window.timeZone nie jest prawidłową strefą czasową IANA, otrzymano: {{timeZone}}',
  atomic_payload_invalid:
    'Atomowy skrypt kwoty zwrócił wynik, którego nie można przeanalizować',
});
