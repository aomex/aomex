import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mk-mk */
export default I18n.satisfies(zh).define({
  empty_key: 'key не може да биде празен',
  invalid_limit: 'limit мора да биде позитивен цел број, примено: {{limit}}',
  invalid_window:
    'window.duration мора да биде позитивно времетраење, примено: {{duration}}',
  invalid_lockout: 'lockout мора да биде позитивно времетраење, примено: {{lockout}}',
  invalid_window_mode: 'window.mode мора да биде fixed или sliding, примено: {{mode}}',
  atomic_payload_invalid:
    'Атомската скрипта за ограничување обиди врати резултат што не може да се разложи',
});
