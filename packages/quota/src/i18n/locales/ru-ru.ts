import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ru-ru */
export default I18n.satisfies(zh).define({
  empty_key: 'key не должен быть пустым',
  invalid_limit: 'limit должен быть положительным целым числом, получено: {{limit}}',
  invalid_amount:
    'amount должен быть положительным целым числом не больше limit, получено: {{amount}}',
  invalid_window:
    'window.duration должен быть положительной длительностью, получено: {{duration}}',
  invalid_time_zone:
    'window.timeZone не является допустимым часовым поясом IANA, получено: {{timeZone}}',
  atomic_payload_invalid:
    'Атомарный скрипт квоты вернул результат, который нельзя разобрать',
});
