import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pl-PL */
export default I18n.satisfies(zh).define({
  wrong_type: 'Wartość jest nieprawidłowego typu',
  not_integer: 'wartość nie jest liczbą całkowitą',
  single_flight_no_result: 'singleFlight nie uzyskał wspólnego wyniku',
  atomic_keys_mismatch:
    'Liczba kluczy zadeklarowana przez skrypt atomowy nie zgadza się z przekazaną, zadeklarowano {{expected}}, faktycznie {{actual}}',
  atomic_key_not_allowed:
    'Skrypt atomowy zabrania dostępu do niezadeklarowanego klucza: {{key}}',
  atomic_num_keys_invalid:
    'numKeys skryptu atomowego musi być nieujemną liczbą całkowitą, otrzymano: {{numKeys}}',
  atomic_result_invalid: 'Skrypt atomowy musi zwrócić ciąg znaków',
  atomic_flow_empty_steps: 'steps przepływu atomowego nie może być puste',
  atomic_flow_bad_key:
    'Indeks KEYS przepływu atomowego jest nieprawidłowy: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Indeks ARGV przepływu atomowego jest nieprawidłowy: {{argv}}',
  atomic_flow_bad_ref: 'Nazwa ref przepływu atomowego jest nieprawidłowa: {{ref}}',
  atomic_flow_missing_ref: 'Przepływ atomowy użył ref bez przypisanej wartości: {{ref}}',
  atomic_flow_no_return: 'Przepływ atomowy nie wykonał return',
  atomic_flow_bad_number:
    'Przepływ atomowy napotkał wartość, której nie można użyć jako liczby skończonej: {{value}}',
  atomic_flow_bad_px:
    'Czas wygaśnięcia przepływu atomowego musi być dodatnią liczbą całkowitą milisekund, otrzymano: {{px}}',
  atomic_flow_bad_rank:
    'Indeks zbioru uporządkowanego przepływu atomowego musi być liczbą całkowitą, otrzymano: {{rank}}',
  atomic_flow_empty_cond: 'Warunek and/or przepływu atomowego nie może być pusty',
  atomic_flow_duplicate_key:
    'Nazwa klucza przepływu atomowego jest zduplikowana: {{name}}',
  atomic_flow_unknown_key:
    'Przepływ atomowy użył niezadeklarowanej nazwy klucza: {{name}}',
  atomic_flow_empty_key_name: 'Nazwa klucza przepływu atomowego nie może być pusta',
  atomic_key_missing: 'W przepływie atomowym brakuje klucza: {{name}}',
  atomic_flow_duplicate_argv:
    'Nazwa parametru przepływu atomowego jest zduplikowana: {{name}}',
  atomic_flow_unknown_argv:
    'Przepływ atomowy użył niezadeklarowanej nazwy parametru: {{name}}',
  atomic_flow_empty_argv_name: 'Nazwa parametru przepływu atomowego nie może być pusta',
  atomic_argv_missing: 'W przepływie atomowym brakuje parametru: {{name}}',
});
