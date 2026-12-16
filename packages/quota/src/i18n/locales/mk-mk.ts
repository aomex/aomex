import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mk-mk */
export default I18n.satisfies(zh).define({
  empty_key: 'key не смее да биде празен',
  invalid_limit: 'limit мора да биде позитивен цел број, примено: {{limit}}',
  invalid_amount:
    'amount мора да биде позитивен цел број што не го надминува limit, примено: {{amount}}',
  invalid_window: 'window.duration мора да биде позитивно траење, примено: {{duration}}',
  invalid_time_zone:
    'window.timeZone не е важечка IANA временска зона, примено: {{timeZone}}',
  atomic_payload_invalid:
    'Атомскиот скрипт за квота врати резултат што не може да се анализира',
});
