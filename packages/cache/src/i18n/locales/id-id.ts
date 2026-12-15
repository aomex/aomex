import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** id-ID */
export default I18n.satisfies(zh).define({
  wrong_type: 'Nilai jenisnya salah',
  not_integer: 'nilai bukan bilangan bulat',
  single_flight_no_result: 'singleFlight tidak mendapatkan hasil bersama',
  atomic_keys_mismatch:
    'Jumlah kunci yang dinyatakan skrip atomik tidak sesuai dengan yang diberikan, dinyatakan {{expected}}, aktual {{actual}}',
  atomic_key_not_allowed:
    'Skrip atomik melarang akses ke kunci yang tidak dinyatakan: {{key}}',
  atomic_num_keys_invalid:
    'numKeys skrip atomik harus berupa bilangan bulat nonnegatif, diterima: {{numKeys}}',
  atomic_result_invalid: 'Skrip atomik harus mengembalikan string',
  atomic_flow_empty_steps: 'steps alur atomik tidak boleh kosong',
  atomic_flow_bad_key:
    'Indeks KEYS alur atomik tidak valid: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Indeks ARGV alur atomik tidak valid: {{argv}}',
  atomic_flow_bad_ref: 'Nama ref alur atomik tidak valid: {{ref}}',
  atomic_flow_missing_ref: 'Alur atomik menggunakan ref yang belum diberi nilai: {{ref}}',
  atomic_flow_no_return: 'Alur atomik tidak menjalankan return',
  atomic_flow_bad_number:
    'Alur atomik menemukan nilai yang tidak dapat digunakan sebagai angka terhingga: {{value}}',
  atomic_flow_bad_px:
    'Kedaluwarsa alur atomik harus berupa bilangan bulat positif dalam milidetik, diterima: {{px}}',
  atomic_flow_bad_rank:
    'Indeks himpunan terurut alur atomik harus berupa bilangan bulat, diterima: {{rank}}',
  atomic_flow_empty_cond: 'Kondisi and/or alur atomik tidak boleh kosong',
  atomic_flow_duplicate_key: 'Nama kunci alur atomik duplikat: {{name}}',
  atomic_flow_unknown_key:
    'Alur atomik menggunakan nama kunci yang tidak dinyatakan: {{name}}',
  atomic_flow_empty_key_name: 'Nama kunci alur atomik tidak boleh kosong',
  atomic_key_missing: 'Alur atomik kekurangan kunci: {{name}}',
  atomic_flow_duplicate_argv: 'Nama parameter alur atomik duplikat: {{name}}',
  atomic_flow_unknown_argv:
    'Alur atomik menggunakan nama parameter yang tidak dinyatakan: {{name}}',
  atomic_flow_empty_argv_name: 'Nama parameter alur atomik tidak boleh kosong',
  atomic_argv_missing: 'Alur atomik kekurangan parameter: {{name}}',
});
