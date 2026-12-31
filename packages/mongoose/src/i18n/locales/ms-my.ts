import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ms-MY */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} mestilah daripada jenis Decimal128',
      not_in_range: '{{label}} melebihi julat nilai yang dibenarkan',
    },
    objectId: {
      must_be_objectId: '{{label}} mestilah jenis ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Medan {{field}} tidak disokong',
    decimal_not_decimal128:
      '{{label}} tidak boleh ditukar kepada Decimal128 tanpa kehilangan',
  },
  invalid_model: 'Mesti menghantar model yang dicipta oleh defineMongooseModel',
  plain_object_requires_model: 'Objek biasa mesti menghantar model',
  record_already_exists: 'Rekod sudah wujud',
  index: {
    help_summary: 'Segerakkan indeks MongoDB',
    load_models: 'Muatkan fail model',
    diff: 'Semak indeks yang perlu disegerakkan',
    no_pending: 'Tiada indeks yang perlu disegerakkan',
    select_message: 'Pilih indeks untuk disegerakkan',
    select_hint: '↑↓ gerak · Space pilih satu/banyak · a pilih semua · Enter hantar',
    confirm:
      'Segerakkan {{count}} indeks yang dipilih? Tekan y untuk sahkan, n untuk batal',
    cancelled: 'Penyegerakan dibatalkan',
    nothing_selected: 'Tiada indeks dipilih',
    add: 'Tambah',
    drop: 'Padam',
    not_connected: 'MongoDB belum disambungkan; sambung dahulu',
    not_tty: 'Jalankan arahan ini dalam terminal interaktif',
    drop_task: 'Padam indeks {{name}} bagi {{model}}',
    create_task: 'Tambah indeks {{name}} bagi {{model}}',
  },
});
