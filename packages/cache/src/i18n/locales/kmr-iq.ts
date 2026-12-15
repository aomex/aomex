import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kmr-IQ */
export default I18n.satisfies(zh).define({
  wrong_type: 'Nirx ji celebê çewt e',
  not_integer: 'nirx ne yekjimar e',
  single_flight_no_result: 'singleFlight encamê parvekirî nestand',
  atomic_keys_mismatch:
    'Hejmara kilîtan a ku skrîpta atomî ragihandiye bi ya hatî dayîn re nagunce, ragihandî {{expected}}, rastî {{actual}}',
  atomic_key_not_allowed:
    'Skrîpta atomî gihîştina kilîta neragihandî qedexe dike: {{key}}',
  atomic_num_keys_invalid:
    'numKeys a skrîpta atomî divê hejmareke temam a ne-neyînî be, hat wergirtin: {{numKeys}}',
  atomic_result_invalid: 'Skrîpta atomî divê rêzikekê vegerîne',
  atomic_flow_empty_steps: 'steps a herika atomî nikare vala be',
  atomic_flow_bad_key:
    'Indeksa KEYS a herika atomî nederbasdar e: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Indeksa ARGV a herika atomî nederbasdar e: {{argv}}',
  atomic_flow_bad_ref: 'Navê ref a herika atomî nederbasdar e: {{ref}}',
  atomic_flow_missing_ref: 'Herika atomî refeke bê nirx bi kar anî: {{ref}}',
  atomic_flow_no_return: 'Herika atomî return pêk neanî',
  atomic_flow_bad_number:
    'Herika atomî rastî nirxekî hat ku nikare wek hejmareke dawî were bikaranîn: {{value}}',
  atomic_flow_bad_px:
    'Dema bidawîbûna herika atomî divê hejmareke temam a erênî ya milîçirkeyan be, hat wergirtin: {{px}}',
  atomic_flow_bad_rank:
    'Indeksa koma rêzkirî ya herika atomî divê hejmareke temam be, hat wergirtin: {{rank}}',
  atomic_flow_empty_cond: 'Mercê and/or a herika atomî nikare vala be',
  atomic_flow_duplicate_key: 'Navê kilîtê yê herika atomî dubare ye: {{name}}',
  atomic_flow_unknown_key:
    'Herika atomî navekî kilîtê yê neragihandî bi kar anî: {{name}}',
  atomic_flow_empty_key_name: 'Navê kilîtê yê herika atomî nikare vala be',
  atomic_key_missing: 'Di herika atomî de kilît kêm e: {{name}}',
  atomic_flow_duplicate_argv: 'Navê parametreyê yê herika atomî dubare ye: {{name}}',
  atomic_flow_unknown_argv:
    'Herika atomî navekî parametreyê yê neragihandî bi kar anî: {{name}}',
  atomic_flow_empty_argv_name: 'Navê parametreyê yê herika atomî nikare vala be',
  atomic_argv_missing: 'Di herika atomî de parametre kêm e: {{name}}',
});
