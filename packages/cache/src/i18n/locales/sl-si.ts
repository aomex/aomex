import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sl-SI */
export default I18n.satisfies(zh).define({
  wrong_type: 'Vrednost je nepravilne vrste',
  not_integer: 'vrednost ni celo število',
  single_flight_no_result: 'singleFlight ni dobil deljenega rezultata',
  atomic_keys_mismatch:
    'Število ključev, ki ga je določil atomski skript, se ne ujema s podanim, določeno {{expected}}, dejansko {{actual}}',
  atomic_key_not_allowed:
    'Atomski skript prepoveduje dostop do nedoločenega ključa: {{key}}',
  atomic_num_keys_invalid:
    'numKeys atomskega skripta mora biti nenegativno celo število, prejeto: {{numKeys}}',
  atomic_result_invalid: 'Atomski skript mora vrniti niz',
  atomic_flow_empty_steps: 'steps atomskega toka ne sme biti prazen',
  atomic_flow_bad_key:
    'Indeks KEYS atomskega toka ni veljaven: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Indeks ARGV atomskega toka ni veljaven: {{argv}}',
  atomic_flow_bad_ref: 'Ime ref atomskega toka ni veljavno: {{ref}}',
  atomic_flow_missing_ref:
    'Atomski tok je uporabil ref brez dodeljene vrednosti: {{ref}}',
  atomic_flow_no_return: 'Atomski tok ni izvedel return',
  atomic_flow_bad_number:
    'Atomski tok je naletel na vrednost, ki je ni mogoče uporabiti kot končno število: {{value}}',
  atomic_flow_bad_px:
    'Potek atomskega toka mora biti pozitivno celo število milisekund, prejeto: {{px}}',
  atomic_flow_bad_rank:
    'Indeks urejene množice atomskega toka mora biti celo število, prejeto: {{rank}}',
  atomic_flow_empty_cond: 'Pogoj and/or atomskega toka ne sme biti prazen',
  atomic_flow_duplicate_key: 'Ime ključa atomskega toka se ponavlja: {{name}}',
  atomic_flow_unknown_key: 'Atomski tok je uporabil nedoločeno ime ključa: {{name}}',
  atomic_flow_empty_key_name: 'Ime ključa atomskega toka ne sme biti prazno',
  atomic_key_missing: 'V atomskem toku manjka ključ: {{name}}',
  atomic_flow_duplicate_argv: 'Ime parametra atomskega toka se ponavlja: {{name}}',
  atomic_flow_unknown_argv: 'Atomski tok je uporabil nedoločeno ime parametra: {{name}}',
  atomic_flow_empty_argv_name: 'Ime parametra atomskega toka ne sme biti prazno',
  atomic_argv_missing: 'V atomskem toku manjka parameter: {{name}}',
});
