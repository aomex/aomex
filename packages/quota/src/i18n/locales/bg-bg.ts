import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bg-bg */
export default I18n.satisfies(zh).define({
  empty_key: 'key не може да бъде празен',
  invalid_limit: 'limit трябва да бъде положително цяло число, получено: {{limit}}',
  invalid_amount:
    'amount трябва да бъде положително цяло число, не по-голямо от limit, получено: {{amount}}',
  invalid_window:
    'window.duration трябва да бъде положителна продължителност, получено: {{duration}}',
  invalid_time_zone:
    'window.timeZone не е валидна IANA часова зона, получено: {{timeZone}}',
  atomic_payload_invalid:
    'Атомният скрипт за квота върна резултат, който не може да бъде анализиран',
});
