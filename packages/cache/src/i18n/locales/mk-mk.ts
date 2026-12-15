import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mk-MK */
export default I18n.satisfies(zh).define({
  wrong_type: 'Вредноста е од погрешен тип',
  not_integer: 'вредноста не е цел број',
  single_flight_no_result: 'singleFlight не доби заеднички резултат',
  atomic_keys_mismatch:
    'Бројот на клучеви што го декларираше атомската скрипта не се совпаѓа со предадениот, декларирани {{expected}}, вистински {{actual}}',
  atomic_key_not_allowed:
    'Атомската скрипта забранува пристап до недеклариран клуч: {{key}}',
  atomic_num_keys_invalid:
    'numKeys на атомската скрипта мора да биде ненегативен цел број, примено: {{numKeys}}',
  atomic_result_invalid: 'Атомската скрипта мора да врати низа',
  atomic_flow_empty_steps: 'steps на атомскиот тек не може да биде празен',
  atomic_flow_bad_key:
    'Индексот KEYS на атомскиот тек е неважечки: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Индексот ARGV на атомскиот тек е неважечки: {{argv}}',
  atomic_flow_bad_ref: 'Името ref на атомскиот тек е неважечко: {{ref}}',
  atomic_flow_missing_ref: 'Атомскиот тек употреби ref без доделена вредност: {{ref}}',
  atomic_flow_no_return: 'Атомскиот тек не изврши return',
  atomic_flow_bad_number:
    'Атомскиот тек наиде на вредност што не може да се употреби како конечен број: {{value}}',
  atomic_flow_bad_px:
    'Истекот на атомскиот тек мора да биде позитивен цел број милисекунди, примено: {{px}}',
  atomic_flow_bad_rank:
    'Индексот на подреденото множество на атомскиот тек мора да биде цел број, примено: {{rank}}',
  atomic_flow_empty_cond: 'Условот and/or на атомскиот тек не може да биде празен',
  atomic_flow_duplicate_key: 'Името на клучот на атомскиот тек се повторува: {{name}}',
  atomic_flow_unknown_key: 'Атомскиот тек употреби недекларирано име на клуч: {{name}}',
  atomic_flow_empty_key_name: 'Името на клучот на атомскиот тек не може да биде празно',
  atomic_key_missing: 'На атомскиот тек му недостасува клучот: {{name}}',
  atomic_flow_duplicate_argv:
    'Името на параметарот на атомскиот тек се повторува: {{name}}',
  atomic_flow_unknown_argv:
    'Атомскиот тек употреби недекларирано име на параметар: {{name}}',
  atomic_flow_empty_argv_name:
    'Името на параметарот на атомскиот тек не може да биде празно',
  atomic_argv_missing: 'На атомскиот тек му недостасува параметарот: {{name}}',
});
