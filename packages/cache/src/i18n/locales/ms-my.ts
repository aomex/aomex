import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ms-MY */
export default I18n.satisfies(zh).define({
  wrong_type: 'Nilai adalah daripada jenis yang salah',
  not_integer: 'nilai bukan integer',
  single_flight_no_result: 'singleFlight tidak memperoleh hasil dikongsi',
  atomic_keys_mismatch:
    'Bilangan kunci yang diisytiharkan skrip atom tidak sepadan dengan yang diberikan, diisytiharkan {{expected}}, sebenar {{actual}}',
  atomic_key_not_allowed:
    'Skrip atom melarang akses kepada kunci yang tidak diisytiharkan: {{key}}',
  atomic_num_keys_invalid:
    'numKeys skrip atom mesti integer bukan negatif, diterima: {{numKeys}}',
  atomic_result_invalid: 'Skrip atom mesti memulangkan rentetan',
  atomic_flow_empty_steps: 'steps aliran atom tidak boleh kosong',
  atomic_flow_bad_key: 'Indeks KEYS aliran atom tidak sah: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Indeks ARGV aliran atom tidak sah: {{argv}}',
  atomic_flow_bad_ref: 'Nama ref aliran atom tidak sah: {{ref}}',
  atomic_flow_missing_ref: 'Aliran atom menggunakan ref yang belum diberi nilai: {{ref}}',
  atomic_flow_no_return: 'Aliran atom tidak melaksanakan return',
  atomic_flow_bad_number:
    'Aliran atom menemui nilai yang tidak boleh digunakan sebagai nombor terhingga: {{value}}',
  atomic_flow_bad_px:
    'Tamat tempoh aliran atom mesti integer positif dalam milisaat, diterima: {{px}}',
  atomic_flow_bad_rank: 'Indeks set tertib aliran atom mesti integer, diterima: {{rank}}',
  atomic_flow_empty_cond: 'Syarat and/or aliran atom tidak boleh kosong',
  atomic_flow_duplicate_key: 'Nama kunci aliran atom berulang: {{name}}',
  atomic_flow_unknown_key:
    'Aliran atom menggunakan nama kunci yang tidak diisytiharkan: {{name}}',
  atomic_flow_empty_key_name: 'Nama kunci aliran atom tidak boleh kosong',
  atomic_key_missing: 'Aliran atom kekurangan kunci: {{name}}',
  atomic_flow_duplicate_argv: 'Nama parameter aliran atom berulang: {{name}}',
  atomic_flow_unknown_argv:
    'Aliran atom menggunakan nama parameter yang tidak diisytiharkan: {{name}}',
  atomic_flow_empty_argv_name: 'Nama parameter aliran atom tidak boleh kosong',
  atomic_argv_missing: 'Aliran atom kekurangan parameter: {{name}}',
});
