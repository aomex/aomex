import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lt-LT */
export default I18n.satisfies(zh).define({
  wrong_type: 'Vertė yra netinkamo tipo',
  not_integer: 'reikšmė nėra sveikasis skaičius',
  single_flight_no_result: 'singleFlight negavo bendro rezultato',
  atomic_keys_mismatch:
    'Atominiame scenarijuje deklaruotas raktų skaičius nesutampa su perduotu, deklaruota {{expected}}, faktinis {{actual}}',
  atomic_key_not_allowed:
    'Atominis scenarijus draudžia prieigą prie nedeklaruoto rakto: {{key}}',
  atomic_num_keys_invalid:
    'Atominio scenarijaus numKeys turi būti neneigiamas sveikasis skaičius, gauta: {{numKeys}}',
  atomic_result_invalid: 'Atominis scenarijus turi grąžinti eilutę',
  atomic_flow_empty_steps: 'Atominio srauto steps negali būti tuščias',
  atomic_flow_bad_key:
    'Atominio srauto KEYS indeksas neteisingas: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Atominio srauto ARGV indeksas neteisingas: {{argv}}',
  atomic_flow_bad_ref: 'Atominio srauto ref vardas neteisingas: {{ref}}',
  atomic_flow_missing_ref: 'Atominis srautas panaudojo nepriskirtą ref: {{ref}}',
  atomic_flow_no_return: 'Atominis srautas neįvykdė return',
  atomic_flow_bad_number:
    'Atominis srautas aptiko reikšmę, kurios negalima naudoti kaip baigtinio skaičiaus: {{value}}',
  atomic_flow_bad_px:
    'Atominio srauto galiojimo laikas turi būti teigiamas sveikasis milisekundžių skaičius, gauta: {{px}}',
  atomic_flow_bad_rank:
    'Atominio srauto rikiuotos aibės indeksas turi būti sveikasis skaičius, gauta: {{rank}}',
  atomic_flow_empty_cond: 'Atominio srauto and/or sąlyga negali būti tuščia',
  atomic_flow_duplicate_key: 'Atominio srauto rakto vardas pasikartoja: {{name}}',
  atomic_flow_unknown_key:
    'Atominis srautas panaudojo nedeklaruotą rakto vardą: {{name}}',
  atomic_flow_empty_key_name: 'Atominio srauto rakto vardas negali būti tuščias',
  atomic_key_missing: 'Atominiame sraute trūksta rakto: {{name}}',
  atomic_flow_duplicate_argv: 'Atominio srauto parametro vardas pasikartoja: {{name}}',
  atomic_flow_unknown_argv:
    'Atominis srautas panaudojo nedeklaruotą parametro vardą: {{name}}',
  atomic_flow_empty_argv_name: 'Atominio srauto parametro vardas negali būti tuščias',
  atomic_argv_missing: 'Atominiame sraute trūksta parametro: {{name}}',
});
