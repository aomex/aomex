import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** cs-CZ */
export default I18n.satisfies(zh).define({
  wrong_type: 'Hodnota je nesprávného typu',
  not_integer: 'hodnota není celé číslo',
  single_flight_no_result: 'singleFlight nezískal sdílený výsledek',
  atomic_keys_mismatch:
    'Počet klíčů deklarovaný atomickým skriptem nesouhlasí s předaným, deklarováno {{expected}}, skutečně {{actual}}',
  atomic_key_not_allowed:
    'Atomický skript zakazuje přístup k nedeklarovanému klíči: {{key}}',
  atomic_num_keys_invalid:
    'numKeys atomického skriptu musí být nezáporné celé číslo, obdrženo: {{numKeys}}',
  atomic_result_invalid: 'Atomický skript musí vrátit řetězec',
  atomic_flow_empty_steps: 'steps atomického toku nesmí být prázdné',
  atomic_flow_bad_key:
    'Index KEYS atomického toku je neplatný: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Index ARGV atomického toku je neplatný: {{argv}}',
  atomic_flow_bad_ref: 'Název ref atomického toku je neplatný: {{ref}}',
  atomic_flow_missing_ref: 'Atomický tok použil nepřiřazený ref: {{ref}}',
  atomic_flow_no_return: 'Atomický tok neprovedl return',
  atomic_flow_bad_number:
    'Atomický tok narazil na hodnotu, kterou nelze použít jako konečné číslo: {{value}}',
  atomic_flow_bad_px:
    'Doba platnosti atomického toku musí být kladný celý počet milisekund, obdrženo: {{px}}',
  atomic_flow_bad_rank:
    'Index uspořádané množiny atomického toku musí být celé číslo, obdrženo: {{rank}}',
  atomic_flow_empty_cond: 'Podmínka and/or atomického toku nesmí být prázdná',
  atomic_flow_duplicate_key: 'Název klíče atomického toku se opakuje: {{name}}',
  atomic_flow_unknown_key: 'Atomický tok použil nedeklarovaný název klíče: {{name}}',
  atomic_flow_empty_key_name: 'Název klíče atomického toku nesmí být prázdný',
  atomic_key_missing: 'V atomickém toku chybí klíč: {{name}}',
  atomic_flow_duplicate_argv: 'Název parametru atomického toku se opakuje: {{name}}',
  atomic_flow_unknown_argv: 'Atomický tok použil nedeklarovaný název parametru: {{name}}',
  atomic_flow_empty_argv_name: 'Název parametru atomického toku nesmí být prázdný',
  atomic_argv_missing: 'V atomickém toku chybí parametr: {{name}}',
});
