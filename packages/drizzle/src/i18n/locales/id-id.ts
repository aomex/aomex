import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** id-ID */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klien tidak memiliki metode transaction',
  invalid_transaction_client: 'Callback transaksi menerima klien yang tidak valid',
  nested_transaction_unsupported:
    'Klien transaksi saat ini tidak mendukung transaksi bersarang',
  root_only_inside_transaction:
    'Tidak dapat memanggil {{method}} saat transaksi aktif; panggilan tidak akan dialihkan ke klien di luar transaksi',
  invalid_transaction_input:
    'Di dalam transaksi yang terbuka, argumen harus berupa fungsi callback',
  missing_member: 'Tidak dapat menemukan {{method}}',
  record_already_exists: 'Rekaman sudah ada',
  invalid_table: 'Harus memberikan objek tabel Drizzle',
  invalid_output_entity: 'Harus memberikan tabel atau view Drizzle',
  invalid_enum: 'Harus memberikan enum Drizzle',
  invalid_column_value: 'Nilai kolom tidak valid',
});
