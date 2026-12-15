import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ru-ru */
export default I18n.satisfies(zh).define({
  empty_key: 'key не должен быть пустым',
  invalid_limit: 'limit должен быть положительным целым числом, получено: {{limit}}',
  invalid_window:
    'window.duration должен быть положительной длительностью, получено: {{duration}}',
  invalid_lockout:
    'lockout должен быть положительной длительностью, получено: {{lockout}}',
  invalid_window_mode: 'window.mode должен быть fixed или sliding, получено: {{mode}}',
  atomic_payload_invalid:
    'Атомарный скрипт ограничения попыток вернул результат, который нельзя разобрать',
});
