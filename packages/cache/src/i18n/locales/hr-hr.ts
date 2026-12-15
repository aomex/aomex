import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hr-HR */
export default I18n.satisfies(zh).define({
  wrong_type: 'Vrijednost je neispravne vrste',
  not_integer: 'vrijednost nije cijeli broj',
  single_flight_no_result: 'singleFlight nije dobio dijeljeni rezultat',
  atomic_keys_mismatch:
    'Broj ključeva koji je deklarirao atomski skript ne odgovara proslijeđenom, deklarirano {{expected}}, stvarno {{actual}}',
  atomic_key_not_allowed:
    'Atomski skript zabranjuje pristup nedeklariranom ključu: {{key}}',
  atomic_num_keys_invalid:
    'numKeys atomskog skripta mora biti nenegativan cijeli broj, primljeno: {{numKeys}}',
  atomic_result_invalid: 'Atomski skript mora vratiti niz',
  atomic_flow_empty_steps: 'steps atomskog toka ne smije biti prazan',
  atomic_flow_bad_key:
    'Indeks KEYS atomskog toka nije valjan: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Indeks ARGV atomskog toka nije valjan: {{argv}}',
  atomic_flow_bad_ref: 'Naziv ref atomskog toka nije valjan: {{ref}}',
  atomic_flow_missing_ref:
    'Atomski tok je upotrijebio ref kojem nije dodijeljena vrijednost: {{ref}}',
  atomic_flow_no_return: 'Atomski tok nije izvršio return',
  atomic_flow_bad_number:
    'Atomski tok je naišao na vrijednost koja se ne može koristiti kao konačan broj: {{value}}',
  atomic_flow_bad_px:
    'Istek atomskog toka mora biti pozitivan cijeli broj milisekundi, primljeno: {{px}}',
  atomic_flow_bad_rank:
    'Indeks uređenog skupa atomskog toka mora biti cijeli broj, primljeno: {{rank}}',
  atomic_flow_empty_cond: 'Uvjet and/or atomskog toka ne smije biti prazan',
  atomic_flow_duplicate_key: 'Naziv ključa atomskog toka se ponavlja: {{name}}',
  atomic_flow_unknown_key:
    'Atomski tok je upotrijebio nedeklarirani naziv ključa: {{name}}',
  atomic_flow_empty_key_name: 'Naziv ključa atomskog toka ne smije biti prazan',
  atomic_key_missing: 'Atomskom toku nedostaje ključ: {{name}}',
  atomic_flow_duplicate_argv: 'Naziv parametra atomskog toka se ponavlja: {{name}}',
  atomic_flow_unknown_argv:
    'Atomski tok je upotrijebio nedeklarirani naziv parametra: {{name}}',
  atomic_flow_empty_argv_name: 'Naziv parametra atomskog toka ne smije biti prazan',
  atomic_argv_missing: 'Atomskom toku nedostaje parametar: {{name}}',
});
