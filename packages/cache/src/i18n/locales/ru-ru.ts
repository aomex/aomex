import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ru-RU */
export default I18n.satisfies(zh).define({
  wrong_type: 'Значение неверного типа',
  not_integer: 'значение не является целым числом',
  single_flight_no_result: 'singleFlight не получил общий результат',
  atomic_keys_mismatch:
    'Число ключей, объявленное атомарным скриптом, не совпадает с переданным, объявлено {{expected}}, фактически {{actual}}',
  atomic_key_not_allowed:
    'Атомарный скрипт запрещает доступ к необъявленному ключу: {{key}}',
  atomic_num_keys_invalid:
    'numKeys атомарного скрипта должен быть неотрицательным целым числом, получено: {{numKeys}}',
  atomic_result_invalid: 'Атомарный скрипт должен вернуть строку',
  atomic_flow_empty_steps: 'steps атомарного потока не может быть пустым',
  atomic_flow_bad_key:
    'Индекс KEYS атомарного потока недопустим: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Индекс ARGV атомарного потока недопустим: {{argv}}',
  atomic_flow_bad_ref: 'Имя ref атомарного потока недопустимо: {{ref}}',
  atomic_flow_missing_ref:
    'Атомарный поток использовал ref без присвоенного значения: {{ref}}',
  atomic_flow_no_return: 'Атомарный поток не выполнил return',
  atomic_flow_bad_number:
    'Атомарный поток встретил значение, которое нельзя использовать как конечное число: {{value}}',
  atomic_flow_bad_px:
    'Срок атомарного потока должен быть положительным целым числом миллисекунд, получено: {{px}}',
  atomic_flow_bad_rank:
    'Индекс упорядоченного множества атомарного потока должен быть целым числом, получено: {{rank}}',
  atomic_flow_empty_cond: 'Условие and/or атомарного потока не может быть пустым',
  atomic_flow_duplicate_key: 'Имя ключа атомарного потока повторяется: {{name}}',
  atomic_flow_unknown_key:
    'Атомарный поток использовал необъявленное имя ключа: {{name}}',
  atomic_flow_empty_key_name: 'Имя ключа атомарного потока не может быть пустым',
  atomic_key_missing: 'В атомарном потоке отсутствует ключ: {{name}}',
  atomic_flow_duplicate_argv: 'Имя параметра атомарного потока повторяется: {{name}}',
  atomic_flow_unknown_argv:
    'Атомарный поток использовал необъявленное имя параметра: {{name}}',
  atomic_flow_empty_argv_name: 'Имя параметра атомарного потока не может быть пустым',
  atomic_argv_missing: 'В атомарном потоке отсутствует параметр: {{name}}',
});
