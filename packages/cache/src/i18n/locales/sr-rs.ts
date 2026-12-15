import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sr-RS */
export default I18n.satisfies(zh).define({
  wrong_type: 'Вредност је нетачног типа',
  not_integer: 'вредност није цео број',
  single_flight_no_result: 'singleFlight није добио дељени резултат',
  atomic_keys_mismatch:
    'Број кључева који је декларисала атомска скрипта не одговара прослеђеном, декларисано {{expected}}, стварно {{actual}}',
  atomic_key_not_allowed:
    'Атомска скрипта забрањује приступ недекларисаном кључу: {{key}}',
  atomic_num_keys_invalid:
    'numKeys атомске скрипте мора бити ненегативан цео број, примљено: {{numKeys}}',
  atomic_result_invalid: 'Атомска скрипта мора да врати ниску',
  atomic_flow_empty_steps: 'steps атомског тока не може бити празан',
  atomic_flow_bad_key:
    'Индекс KEYS атомског тока је неважећи: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Индекс ARGV атомског тока је неважећи: {{argv}}',
  atomic_flow_bad_ref: 'Име ref атомског тока је неважеће: {{ref}}',
  atomic_flow_missing_ref: 'Атомски ток је употребио ref без додељене вредности: {{ref}}',
  atomic_flow_no_return: 'Атомски ток није извршио return',
  atomic_flow_bad_number:
    'Атомски ток је наишао на вредност која се не може користити као коначан број: {{value}}',
  atomic_flow_bad_px:
    'Истек атомског тока мора бити позитиван цео број милисекунди, примљено: {{px}}',
  atomic_flow_bad_rank:
    'Индекс уређеног скупа атомског тока мора бити цео број, примљено: {{rank}}',
  atomic_flow_empty_cond: 'Услов and/or атомског тока не може бити празан',
  atomic_flow_duplicate_key: 'Име кључа атомског тока се понавља: {{name}}',
  atomic_flow_unknown_key: 'Атомски ток је употребио недекларисано име кључа: {{name}}',
  atomic_flow_empty_key_name: 'Име кључа атомског тока не може бити празно',
  atomic_key_missing: 'Атомском току недостаје кључ: {{name}}',
  atomic_flow_duplicate_argv: 'Име параметра атомског тока се понавља: {{name}}',
  atomic_flow_unknown_argv:
    'Атомски ток је употребио недекларисано име параметра: {{name}}',
  atomic_flow_empty_argv_name: 'Име параметра атомског тока не може бити празно',
  atomic_argv_missing: 'Атомском току недостаје параметар: {{name}}',
});
