import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** id-ID */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klien tidak memiliki metode $transaction',
  invalid_transaction_client: 'Callback transaksi menerima klien yang tidak valid',
  nested_transaction_unsupported:
    'Klien transaksi saat ini tidak mendukung transaksi bersarang',
  nested_transaction_array:
    'Bentuk array tidak dapat digunakan di dalam transaksi yang sudah terbuka, gunakan callback',
  root_only_inside_transaction:
    '{{method}} tidak dapat dipanggil saat transaksi sedang berlangsung; panggilan ini tidak akan dialihkan ke klien di luar transaksi',
  invalid_transaction_input:
    'Di dalam transaksi yang sudah terbuka, argumen transaksi harus berupa fungsi callback',
  invalid_extends_result: '$extends harus mengembalikan objek klien',
  missing_member: '{{method}} tidak ditemukan',
  record_already_exists: 'Rekaman sudah ada',
});
