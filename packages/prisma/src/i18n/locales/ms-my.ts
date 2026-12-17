import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ms-MY */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klien tiada kaedah $transaction',
  invalid_transaction_client: 'Panggil balik transaksi menerima klien yang tidak sah',
  nested_transaction_unsupported:
    'Klien transaksi semasa tidak menyokong transaksi bersarang',
  nested_transaction_array:
    'Bentuk tatasusunan tidak boleh digunakan dalam transaksi yang sudah dibuka, gunakan panggil balik',
  root_only_inside_transaction:
    '{{method}} tidak boleh dipanggil semasa transaksi sedang berjalan; panggilan ini tidak akan dialihkan ke klien di luar transaksi',
  invalid_transaction_input:
    'Dalam transaksi yang sudah dibuka, argumen transaksi mestilah fungsi panggil balik',
  invalid_extends_result: '$extends mesti memulangkan objek klien',
  missing_member: '{{method}} tidak dijumpai',
  record_already_exists: 'Rekod sudah wujud',
});
