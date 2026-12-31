import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** id-ID */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} harus bertipe Desimal128',
      not_in_range: '{{label}} melebihi rentang nilai yang diizinkan',
    },
    objectId: {
      must_be_objectId: '{{label}} harus bertipe ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Bidang {{field}} tidak didukung',
    decimal_not_decimal128:
      '{{label}} tidak dapat dikonversi ke Decimal128 tanpa kehilangan presisi',
  },
  invalid_model: 'Harus meneruskan model yang dibuat oleh defineMongooseModel',
  plain_object_requires_model: 'Objek biasa harus meneruskan model',
  record_already_exists: 'Rekaman sudah ada',
  index: {
    help_summary: 'Sinkronkan indeks MongoDB',
    load_models: 'Muat berkas model',
    diff: 'Periksa indeks yang perlu disinkronkan',
    no_pending: 'Tidak ada indeks yang perlu disinkronkan',
    select_message: 'Pilih indeks yang akan disinkronkan',
    select_hint: '↑↓ pindah · Spasi pilih satu/banyak · a pilih semua · Enter kirim',
    confirm:
      'Sinkronkan {{count}} indeks yang dipilih? Tekan y untuk konfirmasi, n untuk batal',
    cancelled: 'Sinkronisasi dibatalkan',
    nothing_selected: 'Tidak ada indeks yang dipilih',
    add: 'Tambah',
    drop: 'Hapus',
    not_connected: 'MongoDB belum terhubung; hubungkan dulu',
    not_tty: 'Jalankan perintah ini di terminal interaktif',
    drop_task: 'Hapus indeks {{name}} pada {{model}}',
    create_task: 'Tambah indeks {{name}} pada {{model}}',
  },
});
