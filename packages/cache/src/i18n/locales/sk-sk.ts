import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sk-SK */
export default I18n.satisfies(zh).define({
  wrong_type: 'Hodnota je nesprávneho typu',
  not_integer: 'hodnota nie je celé číslo',
  single_flight_no_result: 'singleFlight nezískal zdieľaný výsledok',
  atomic_keys_mismatch:
    'Počet kľúčov deklarovaný atomickým skriptom nesúhlasí s odovzdaným, deklarované {{expected}}, skutočné {{actual}}',
  atomic_key_not_allowed:
    'Atomický skript zakazuje prístup k nedeklarovanému kľúču: {{key}}',
  atomic_num_keys_invalid:
    'numKeys atomického skriptu musí byť nezáporné celé číslo, prijaté: {{numKeys}}',
  atomic_result_invalid: 'Atomický skript musí vrátiť reťazec',
  atomic_flow_empty_steps: 'steps atomického toku nesmie byť prázdne',
  atomic_flow_bad_key:
    'Index KEYS atomického toku je neplatný: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Index ARGV atomického toku je neplatný: {{argv}}',
  atomic_flow_bad_ref: 'Názov ref atomického toku je neplatný: {{ref}}',
  atomic_flow_missing_ref: 'Atomický tok použil nepriradený ref: {{ref}}',
  atomic_flow_no_return: 'Atomický tok nevykonal return',
  atomic_flow_bad_number:
    'Atomický tok narazil na hodnotu, ktorú nemožno použiť ako konečné číslo: {{value}}',
  atomic_flow_bad_px:
    'Platnosť atomického toku musí byť kladný celý počet milisekúnd, prijaté: {{px}}',
  atomic_flow_bad_rank:
    'Index usporiadanej množiny atomického toku musí byť celé číslo, prijaté: {{rank}}',
  atomic_flow_empty_cond: 'Podmienka and/or atomického toku nesmie byť prázdna',
  atomic_flow_duplicate_key: 'Názov kľúča atomického toku sa opakuje: {{name}}',
  atomic_flow_unknown_key: 'Atomický tok použil nedeklarovaný názov kľúča: {{name}}',
  atomic_flow_empty_key_name: 'Názov kľúča atomického toku nesmie byť prázdny',
  atomic_key_missing: 'V atomickom toku chýba kľúč: {{name}}',
  atomic_flow_duplicate_argv: 'Názov parametra atomického toku sa opakuje: {{name}}',
  atomic_flow_unknown_argv: 'Atomický tok použil nedeklarovaný názov parametra: {{name}}',
  atomic_flow_empty_argv_name: 'Názov parametra atomického toku nesmie byť prázdny',
  atomic_argv_missing: 'V atomickom toku chýba parameter: {{name}}',
});
