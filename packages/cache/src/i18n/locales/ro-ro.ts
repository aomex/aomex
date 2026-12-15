import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ro-RO */
export default I18n.satisfies(zh).define({
  wrong_type: 'Valoarea este de tip incorect',
  not_integer: 'valoarea nu este un număr întreg',
  single_flight_no_result: 'singleFlight nu a obținut un rezultat partajat',
  atomic_keys_mismatch:
    'Numărul de chei declarat de scriptul atomic nu corespunde cu cel transmis, declarat {{expected}}, efectiv {{actual}}',
  atomic_key_not_allowed:
    'Scriptul atomic interzice accesul la o cheie nedeclarată: {{key}}',
  atomic_num_keys_invalid:
    'numKeys al scriptului atomic trebuie să fie un întreg nenegativ, primit: {{numKeys}}',
  atomic_result_invalid: 'Scriptul atomic trebuie să returneze un șir',
  atomic_flow_empty_steps: 'steps al fluxului atomic nu poate fi gol',
  atomic_flow_bad_key:
    'Indexul KEYS al fluxului atomic este nevalid: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Indexul ARGV al fluxului atomic este nevalid: {{argv}}',
  atomic_flow_bad_ref: 'Numele ref al fluxului atomic este nevalid: {{ref}}',
  atomic_flow_missing_ref: 'Fluxul atomic a folosit un ref neatribuit: {{ref}}',
  atomic_flow_no_return: 'Fluxul atomic nu a executat return',
  atomic_flow_bad_number:
    'Fluxul atomic a întâlnit o valoare care nu poate fi folosită ca număr finit: {{value}}',
  atomic_flow_bad_px:
    'Expirarea fluxului atomic trebuie să fie un întreg pozitiv în milisecunde, primit: {{px}}',
  atomic_flow_bad_rank:
    'Indicele mulțimii ordonate a fluxului atomic trebuie să fie un număr întreg, primit: {{rank}}',
  atomic_flow_empty_cond: 'Condiția and/or a fluxului atomic nu poate fi goală',
  atomic_flow_duplicate_key: 'Numele cheii din fluxul atomic este duplicat: {{name}}',
  atomic_flow_unknown_key:
    'Fluxul atomic a folosit un nume de cheie nedeclarat: {{name}}',
  atomic_flow_empty_key_name: 'Numele cheii din fluxul atomic nu poate fi gol',
  atomic_key_missing: 'Fluxului atomic îi lipsește cheia: {{name}}',
  atomic_flow_duplicate_argv:
    'Numele parametrului din fluxul atomic este duplicat: {{name}}',
  atomic_flow_unknown_argv:
    'Fluxul atomic a folosit un nume de parametru nedeclarat: {{name}}',
  atomic_flow_empty_argv_name: 'Numele parametrului din fluxul atomic nu poate fi gol',
  atomic_argv_missing: 'Fluxului atomic îi lipsește parametrul: {{name}}',
});
