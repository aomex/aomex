import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** et-EE */
export default I18n.satisfies(zh).define({
  wrong_type: 'Väärtus on vale tüüpi',
  not_integer: 'väärtus ei ole täisarv',
  single_flight_no_result: 'singleFlight ei saanud jagatud tulemust',
  atomic_keys_mismatch:
    'Aatomskripti deklareeritud võtmete arv ei ühti edastatuga, deklareeritud {{expected}}, tegelik {{actual}}',
  atomic_key_not_allowed:
    'Aatomskript ei tohi pöörduda deklareerimata võtme poole: {{key}}',
  atomic_num_keys_invalid:
    'Aatomskripti numKeys peab olema mittenegatiivne täisarv, saadi: {{numKeys}}',
  atomic_result_invalid: 'Aatomskript peab tagastama sõne',
  atomic_flow_empty_steps: 'Aatomvoo steps ei tohi olla tühi',
  atomic_flow_bad_key: 'Aatomvoo KEYS indeks on vigane: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Aatomvoo ARGV indeks on vigane: {{argv}}',
  atomic_flow_bad_ref: 'Aatomvoo ref nimi on vigane: {{ref}}',
  atomic_flow_missing_ref: 'Aatomvoog kasutas omistamata ref-i: {{ref}}',
  atomic_flow_no_return: 'Aatomvoog ei käivitanud return-i',
  atomic_flow_bad_number:
    'Aatomvoog kohtas väärtust, mida ei saa kasutada lõpliku arvuna: {{value}}',
  atomic_flow_bad_px:
    'Aatomvoo aegumisaeg peab olema positiivne täisarv millisekundites, saadi: {{px}}',
  atomic_flow_bad_rank:
    'Aatomvoo järjestatud hulga indeks peab olema täisarv, saadi: {{rank}}',
  atomic_flow_empty_cond: 'Aatomvoo and/or tingimus ei tohi olla tühi',
  atomic_flow_duplicate_key: 'Aatomvoo võtmenimi kordub: {{name}}',
  atomic_flow_unknown_key: 'Aatomvoog kasutas deklareerimata võtmenime: {{name}}',
  atomic_flow_empty_key_name: 'Aatomvoo võtmenimi ei tohi olla tühi',
  atomic_key_missing: 'Aatomvool puudub võti: {{name}}',
  atomic_flow_duplicate_argv: 'Aatomvoo parameetrinimi kordub: {{name}}',
  atomic_flow_unknown_argv: 'Aatomvoog kasutas deklareerimata parameetrinime: {{name}}',
  atomic_flow_empty_argv_name: 'Aatomvoo parameetrinimi ei tohi olla tühi',
  atomic_argv_missing: 'Aatomvool puudub parameeter: {{name}}',
});
