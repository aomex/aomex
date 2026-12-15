import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** is-IS */
export default I18n.satisfies(zh).define({
  wrong_type: 'Gildi er af rangri gerð',
  not_integer: 'gildi er ekki heiltala',
  single_flight_no_result: 'singleFlight fékk ekki sameiginlega niðurstöðu',
  atomic_keys_mismatch:
    'Fjöldi lykla sem atómskriptið tilgreindi stemmir ekki við innsendan fjölda, tilgreint {{expected}}, raunverulegt {{actual}}',
  atomic_key_not_allowed:
    'Atómskriptið bannar aðgang að lykli sem ekki var tilgreindur: {{key}}',
  atomic_num_keys_invalid:
    'numKeys atómskriptsins verður að vera ekki-neikvæð heiltala, móttekið: {{numKeys}}',
  atomic_result_invalid: 'Atómskriptið verður að skila streng',
  atomic_flow_empty_steps: 'steps atómflæðisins má ekki vera tómt',
  atomic_flow_bad_key:
    'KEYS-vísir atómflæðisins er ógildur: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'ARGV-vísir atómflæðisins er ógildur: {{argv}}',
  atomic_flow_bad_ref: 'ref-heiti atómflæðisins er ógilt: {{ref}}',
  atomic_flow_missing_ref: 'Atómflæðið notaði ref sem ekki hefur verið úthlutað: {{ref}}',
  atomic_flow_no_return: 'Atómflæðið keyrði ekki return',
  atomic_flow_bad_number:
    'Atómflæðið rakst á gildi sem ekki er hægt að nota sem endanlega tölu: {{value}}',
  atomic_flow_bad_px:
    'Gildistími atómflæðisins verður að vera jákvæð heiltala í millisekúndum, móttekið: {{px}}',
  atomic_flow_bad_rank:
    'Index raðaðs mengis atómflæðisins verður að vera heiltala, móttekið: {{rank}}',
  atomic_flow_empty_cond: 'and/or-skilyrði atómflæðisins má ekki vera tómt',
  atomic_flow_duplicate_key: 'Lykilheiti atómflæðisins er tvítekið: {{name}}',
  atomic_flow_unknown_key:
    'Atómflæðið notaði lykilheiti sem ekki var tilgreint: {{name}}',
  atomic_flow_empty_key_name: 'Lykilheiti atómflæðisins má ekki vera tómt',
  atomic_key_missing: 'Atómflæðinu vantar lykilinn: {{name}}',
  atomic_flow_duplicate_argv: 'Færibreytuheiti atómflæðisins er tvítekið: {{name}}',
  atomic_flow_unknown_argv:
    'Atómflæðið notaði færibreytuheiti sem ekki var tilgreint: {{name}}',
  atomic_flow_empty_argv_name: 'Færibreytuheiti atómflæðisins má ekki vera tómt',
  atomic_argv_missing: 'Atómflæðinu vantar færibreytuna: {{name}}',
});
