import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bg-bg */
export default I18n.satisfies(zh).define({
  empty_key: 'key не може да бъде празен',
  invalid_limit: 'limit трябва да е положително цяло число, получено: {{limit}}',
  invalid_window:
    'window.duration трябва да е положителна продължителност, получено: {{duration}}',
  invalid_lockout:
    'lockout трябва да е положителна продължителност, получено: {{lockout}}',
  invalid_window_mode: 'window.mode трябва да е fixed или sliding, получено: {{mode}}',
  atomic_payload_invalid:
    'Атомният скрипт за ограничаване на опитите върна резултат, който не може да се разчете',
});
