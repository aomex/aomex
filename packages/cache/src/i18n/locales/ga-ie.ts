import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ga-IE */
export default I18n.satisfies(zh).define({
  wrong_type: 'Tá an luach de chineál mícheart',
  not_integer: 'nach bhfuil luach slánuimhir',
  single_flight_no_result: 'Ní bhfuair singleFlight toradh roinnte',
  atomic_keys_mismatch:
    'Ní hionann líon na n-eochracha a dhearbhaigh an script adamhach agus an líon a tugadh, dearbhaithe {{expected}}, iarbhír {{actual}}',
  atomic_key_not_allowed:
    'Cuireann an script adamhach cosc ar rochtain ar eochair nár dearbhaíodh: {{key}}',
  atomic_num_keys_invalid:
    'Caithfidh numKeys an script adamhaigh a bheith ina shlánuimhir neamhdhiúltach, faighte: {{numKeys}}',
  atomic_result_invalid: 'Caithfidh an script adamhach teaghrán a thabhairt ar ais',
  atomic_flow_empty_steps: 'Ní féidir le steps an tsreafa adamhaigh a bheith folamh',
  atomic_flow_bad_key:
    'Tá innéacs KEYS an tsreafa adamhaigh neamhbhailí: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Tá innéacs ARGV an tsreafa adamhaigh neamhbhailí: {{argv}}',
  atomic_flow_bad_ref: 'Tá ainm ref an tsreafa adamhaigh neamhbhailí: {{ref}}',
  atomic_flow_missing_ref: "D'úsáid an sreabhadh adamhach ref nár sannadh: {{ref}}",
  atomic_flow_no_return: 'Níor fhorghníomhaigh an sreabhadh adamhach return',
  atomic_flow_bad_number:
    'Tháinig an sreabhadh adamhach ar luach nach féidir a úsáid mar uimhir chríochnaithe: {{value}}',
  atomic_flow_bad_px:
    'Caithfidh dul in éag an tsreafa adamhaigh a bheith ina shlánuimhir dhearfach de mhilleasoicindí, faighte: {{px}}',
  atomic_flow_bad_rank:
    'Caithfidh innéacs tacar sórtáilte an tsreafa adamhaigh a bheith ina shlánuimhir, faighte: {{rank}}',
  atomic_flow_empty_cond:
    'Ní féidir le coinníoll and/or an tsreafa adamhaigh a bheith folamh',
  atomic_flow_duplicate_key: 'Tá ainm eochrach an tsreafa adamhaigh dúbláilte: {{name}}',
  atomic_flow_unknown_key:
    "D'úsáid an sreabhadh adamhach ainm eochrach nár dearbhaíodh: {{name}}",
  atomic_flow_empty_key_name:
    'Ní féidir le hainm eochrach an tsreafa adamhaigh a bheith folamh',
  atomic_key_missing: 'Tá an eochair in easnamh ar an sreabhadh adamhach: {{name}}',
  atomic_flow_duplicate_argv:
    'Tá ainm paraiméadair an tsreafa adamhaigh dúbláilte: {{name}}',
  atomic_flow_unknown_argv:
    "D'úsáid an sreabhadh adamhach ainm paraiméadair nár dearbhaíodh: {{name}}",
  atomic_flow_empty_argv_name:
    'Ní féidir le hainm paraiméadair an tsreafa adamhaigh a bheith folamh',
  atomic_argv_missing: 'Tá an paraiméadar in easnamh ar an sreabhadh adamhach: {{name}}',
});
