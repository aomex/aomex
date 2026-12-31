import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uz-UZ */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: "{{label}} Decimal128 turida bo'lishi kerak",
      not_in_range: "{{label}} ruxsat etilgan qiymat oralig'idan oshib ketadi",
    },
    objectId: {
      must_be_objectId: "{{label}} ObjectId turida bo'lishi kerak",
    },
  },
  mongoose: {
    unsupported_field: 'Maydon {{field}} qo‘llab-quvvatlanmaydi',
    decimal_not_decimal128:
      "{{label}} ni yo'qotishsiz Decimal128 ga aylantirib bo'lmaydi",
  },
  invalid_model: 'defineMongooseModel orqali yaratilgan modelni uzatish kerak',
  plain_object_requires_model: 'Oddiy obyekt uchun model uzatilishi kerak',
  record_already_exists: 'Yozuv allaqachon mavjud',
  index: {
    help_summary: 'MongoDB indekslarini sinxronlash',
    load_models: 'Model fayllarini yuklash',
    diff: 'Sinxronlanadigan indekslarni tekshirish',
    no_pending: 'Sinxronlanadigan indeks yo‘q',
    select_message: 'Sinxronlanadigan indekslarni tanlang',
    select_hint:
      '↑↓ siljitish · Space bitta/ko‘p tanlov · a barchasini tanlash · Enter yuborish',
    confirm:
      'Tanlangan {{count}} indeks sinxronlansinmi? Tasdiqlash uchun y, bekor qilish uchun n',
    cancelled: 'Sinxronlash bekor qilindi',
    nothing_selected: 'Hech qanday indeks tanlanmadi',
    add: 'Qo‘shish',
    drop: 'O‘chirish',
    not_connected: 'MongoDB ulanmagan; avval ulaning',
    not_tty: 'Bu buyruqni interaktiv terminalda ishga tushiring',
    drop_task: '{{model}} indeksini o‘chirish: {{name}}',
    create_task: '{{model}} indeksini qo‘shish: {{name}}',
  },
});
