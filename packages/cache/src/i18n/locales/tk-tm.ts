import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** tk-TM */
export default I18n.satisfies(zh).define({
  wrong_type: 'Bahasy nädogry görnüşde',
  not_integer: 'baha bitewi san däl',
  single_flight_no_result: 'singleFlight paýlaşylan netije almady',
  atomic_keys_mismatch:
    'Atom skriptiniň yglan eden açar sany geçirilen san bilen gabat gelenok, yglan edilen {{expected}}, hakyky {{actual}}',
  atomic_key_not_allowed:
    'Atom skripti yglan edilmedik açara girmegi gadagan edýär: {{key}}',
  atomic_num_keys_invalid:
    'Atom skriptiniň numKeys bahasy otrisatel däl bitewi san bolmaly, alyndy: {{numKeys}}',
  atomic_result_invalid: 'Atom skripti setir gaýtarmaly',
  atomic_flow_empty_steps: 'Atom akymynyň steps sanawy boş bolup bilmez',
  atomic_flow_bad_key:
    'Atom akymynyň KEYS indeksi nädogry: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Atom akymynyň ARGV indeksi nädogry: {{argv}}',
  atomic_flow_bad_ref: 'Atom akymynyň ref ady nädogry: {{ref}}',
  atomic_flow_missing_ref: 'Atom akymy baha berilmedik ref ulandy: {{ref}}',
  atomic_flow_no_return: 'Atom akymy return ýerine ýetirmedi',
  atomic_flow_bad_number:
    'Atom akymy ahyrky san hökmünde ulanyp bolmaýan baha duşdy: {{value}}',
  atomic_flow_bad_px:
    'Atom akymynyň möhleti oňyn bitewi millisekund bolmaly, alyndy: {{px}}',
  atomic_flow_bad_rank:
    'Atom akymynyň tertipli köplük indeksi bitewi san bolmaly, alyndy: {{rank}}',
  atomic_flow_empty_cond: 'Atom akymynyň and/or şerti boş bolup bilmez',
  atomic_flow_duplicate_key: 'Atom akymynyň açar ady gaýtalanýar: {{name}}',
  atomic_flow_unknown_key: 'Atom akymy yglan edilmedik açar adyny ulandy: {{name}}',
  atomic_flow_empty_key_name: 'Atom akymynyň açar ady boş bolup bilmez',
  atomic_key_missing: 'Atom akymynda açar ýok: {{name}}',
  atomic_flow_duplicate_argv: 'Atom akymynyň parametr ady gaýtalanýar: {{name}}',
  atomic_flow_unknown_argv: 'Atom akymy yglan edilmedik parametr adyny ulandy: {{name}}',
  atomic_flow_empty_argv_name: 'Atom akymynyň parametr ady boş bolup bilmez',
  atomic_argv_missing: 'Atom akymynda parametr ýok: {{name}}',
});
