import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fi-FI */
export default I18n.satisfies(zh).define({
  wrong_type: 'Arvo on väärää tyyppiä',
  not_integer: 'arvo ei ole kokonaisluku',
  single_flight_no_result: 'singleFlight ei saanut jaettua tulosta',
  atomic_keys_mismatch:
    'Atomiskriptin ilmoittama avainten määrä ei vastaa annettua, ilmoitettu {{expected}}, todellinen {{actual}}',
  atomic_key_not_allowed: 'Atomiskripti ei saa käyttää ilmoittamatonta avainta: {{key}}',
  atomic_num_keys_invalid:
    'Atomiskriptin numKeys on oltava ei-negatiivinen kokonaisluku, saatiin: {{numKeys}}',
  atomic_result_invalid: 'Atomiskriptin on palautettava merkkijono',
  atomic_flow_empty_steps: 'Atomivuon steps ei saa olla tyhjä',
  atomic_flow_bad_key:
    'Atomivuon KEYS-indeksi on virheellinen: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Atomivuon ARGV-indeksi on virheellinen: {{argv}}',
  atomic_flow_bad_ref: 'Atomivuon ref-nimi on virheellinen: {{ref}}',
  atomic_flow_missing_ref:
    'Atomivuo käytti ref-arvoa, jolle ei ole annettu arvoa: {{ref}}',
  atomic_flow_no_return: 'Atomivuo ei suorittanut return-kutsua',
  atomic_flow_bad_number:
    'Atomivuo kohtasi arvon, jota ei voi käyttää äärellisenä lukuna: {{value}}',
  atomic_flow_bad_px:
    'Atomivuon vanhentumisajan on oltava positiivinen kokonaisluku millisekunteina, saatiin: {{px}}',
  atomic_flow_bad_rank:
    'Atomivuon järjestetyn joukon indeksin on oltava kokonaisluku, saatiin: {{rank}}',
  atomic_flow_empty_cond: 'Atomivuon and/or-ehto ei saa olla tyhjä',
  atomic_flow_duplicate_key: 'Atomivuon avaimen nimi toistuu: {{name}}',
  atomic_flow_unknown_key: 'Atomivuo käytti ilmoittamatonta avaimen nimeä: {{name}}',
  atomic_flow_empty_key_name: 'Atomivuon avaimen nimi ei saa olla tyhjä',
  atomic_key_missing: 'Atomivuosta puuttuu avain: {{name}}',
  atomic_flow_duplicate_argv: 'Atomivuon parametrin nimi toistuu: {{name}}',
  atomic_flow_unknown_argv: 'Atomivuo käytti ilmoittamatonta parametrin nimeä: {{name}}',
  atomic_flow_empty_argv_name: 'Atomivuon parametrin nimi ei saa olla tyhjä',
  atomic_argv_missing: 'Atomivuosta puuttuu parametri: {{name}}',
});
