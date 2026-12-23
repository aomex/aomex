import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ms-MY */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klien tiada kaedah transaction',
  invalid_transaction_client: 'Panggilan balik transaksi menerima klien yang tidak sah',
  nested_transaction_unsupported:
    'Klien transaksi semasa tidak menyokong transaksi bersarang',
  root_only_inside_transaction:
    'Tidak boleh memanggil {{method}} semasa transaksi aktif; panggilan tidak akan dialihkan kepada klien di luar transaksi',
  invalid_transaction_input:
    'Dalam transaksi yang dibuka, argumen mestilah fungsi panggilan balik',
  missing_member: 'Tidak jumpa {{method}}',
  record_already_exists: 'Rekod sudah wujud',
  invalid_table: 'Mesti memberikan objek jadual Drizzle',
  invalid_output_entity: 'Mesti memberikan jadual atau view Drizzle',
  invalid_enum: 'Mesti memberikan enum Drizzle',
  invalid_column_value: 'Nilai lajur tidak sah',
});
