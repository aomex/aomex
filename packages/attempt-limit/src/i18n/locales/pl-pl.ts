import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pl-pl */
export default I18n.satisfies(zh).define({
  empty_key: 'key nie może być pusty',
  invalid_limit: 'limit musi być dodatnią liczbą całkowitą, otrzymano: {{limit}}',
  invalid_window:
    'window.duration musi być dodatnim czasem trwania, otrzymano: {{duration}}',
  invalid_lockout: 'lockout musi być dodatnim czasem trwania, otrzymano: {{lockout}}',
  invalid_window_mode: 'window.mode musi być fixed lub sliding, otrzymano: {{mode}}',
  atomic_payload_invalid:
    'Atomowy skrypt limitu prób zwrócił wynik, którego nie można zinterpretować',
});
