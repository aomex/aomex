import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uk-UA */
export default I18n.satisfies(zh).define({
  wrong_type: 'Значення має неправильний тип',
  not_integer: 'значення не є цілим числом',
  single_flight_no_result: 'singleFlight не отримав спільний результат',
  atomic_keys_mismatch:
    'Кількість ключів, оголошена атомарним скриптом, не збігається з переданою, оголошено {{expected}}, фактично {{actual}}',
  atomic_key_not_allowed:
    'Атомарний скрипт забороняє доступ до неоголошеного ключа: {{key}}',
  atomic_num_keys_invalid:
    "numKeys атомарного скрипта має бути невід'ємним цілим числом, отримано: {{numKeys}}",
  atomic_result_invalid: 'Атомарний скрипт має повернути рядок',
  atomic_flow_empty_steps: 'steps атомарного потоку не може бути порожнім',
  atomic_flow_bad_key:
    'Індекс KEYS атомарного потоку недійсний: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Індекс ARGV атомарного потоку недійсний: {{argv}}',
  atomic_flow_bad_ref: "Ім'я ref атомарного потоку недійсне: {{ref}}",
  atomic_flow_missing_ref:
    'Атомарний потік використав ref без присвоєного значення: {{ref}}',
  atomic_flow_no_return: 'Атомарний потік не виконав return',
  atomic_flow_bad_number:
    'Атомарний потік натрапив на значення, яке не можна використати як скінченне число: {{value}}',
  atomic_flow_bad_px:
    'Термін атомарного потоку має бути додатним цілим числом мілісекунд, отримано: {{px}}',
  atomic_flow_bad_rank:
    'Індекс упорядкованої множини атомарного потоку має бути цілим числом, отримано: {{rank}}',
  atomic_flow_empty_cond: 'Умова and/or атомарного потоку не може бути порожньою',
  atomic_flow_duplicate_key: "Ім'я ключа атомарного потоку повторюється: {{name}}",
  atomic_flow_unknown_key: "Атомарний потік використав неоголошене ім'я ключа: {{name}}",
  atomic_flow_empty_key_name: "Ім'я ключа атомарного потоку не може бути порожнім",
  atomic_key_missing: 'В атомарному потоці бракує ключа: {{name}}',
  atomic_flow_duplicate_argv: "Ім'я параметра атомарного потоку повторюється: {{name}}",
  atomic_flow_unknown_argv:
    "Атомарний потік використав неоголошене ім'я параметра: {{name}}",
  atomic_flow_empty_argv_name: "Ім'я параметра атомарного потоку не може бути порожнім",
  atomic_argv_missing: 'В атомарному потоці бракує параметра: {{name}}',
});
