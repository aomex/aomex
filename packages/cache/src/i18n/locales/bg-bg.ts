import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bg-BG */
export default I18n.satisfies(zh).define({
  wrong_type: 'Стойността е от неправилен тип',
  not_integer: 'стойността не е цяло число',
  single_flight_no_result: 'singleFlight не получи споделен резултат',
  atomic_keys_mismatch:
    'Броят ключове, обявен от атомния скрипт, не съвпада с подадения, обявени {{expected}}, действителни {{actual}}',
  atomic_key_not_allowed: 'Атомният скрипт забранява достъп до необявен ключ: {{key}}',
  atomic_num_keys_invalid:
    'numKeys на атомния скрипт трябва да е неотрицателно цяло число, получено: {{numKeys}}',
  atomic_result_invalid: 'Атомният скрипт трябва да върне низ',
  atomic_flow_empty_steps: 'steps на атомния поток не може да е празен',
  atomic_flow_bad_key:
    'Индексът KEYS на атомния поток е невалиден: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Индексът ARGV на атомния поток е невалиден: {{argv}}',
  atomic_flow_bad_ref: 'Името ref на атомния поток е невалидно: {{ref}}',
  atomic_flow_missing_ref: 'Атомният поток използва неприсвоен ref: {{ref}}',
  atomic_flow_no_return: 'Атомният поток не изпълни return',
  atomic_flow_bad_number:
    'Атомният поток срещна стойност, която не може да се използва като крайно число: {{value}}',
  atomic_flow_bad_px:
    'Срокът на атомния поток трябва да е положително цяло число в милисекунди, получено: {{px}}',
  atomic_flow_bad_rank:
    'Индексът на подреденото множество на атомния поток трябва да е цяло число, получено: {{rank}}',
  atomic_flow_empty_cond: 'Условието and/or на атомния поток не може да е празно',
  atomic_flow_duplicate_key: 'Името на ключ в атомния поток се повтаря: {{name}}',
  atomic_flow_unknown_key: 'Атомният поток използва необявено име на ключ: {{name}}',
  atomic_flow_empty_key_name: 'Името на ключ в атомния поток не може да е празно',
  atomic_key_missing: 'В атомния поток липсва ключ: {{name}}',
  atomic_flow_duplicate_argv: 'Името на параметър в атомния поток се повтаря: {{name}}',
  atomic_flow_unknown_argv:
    'Атомният поток използва необявено име на параметър: {{name}}',
  atomic_flow_empty_argv_name: 'Името на параметър в атомния поток не може да е празно',
  atomic_argv_missing: 'В атомния поток липсва параметър: {{name}}',
});
