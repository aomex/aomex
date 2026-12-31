import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ur-PK */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} Decimal128 قسم کا ہونا چاہیے۔',
      not_in_range: '{{label}} اجازت شدہ قدر کی حد سے زیادہ ہے۔',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId قسم کا ہونا چاہیے۔',
    },
  },
  mongoose: {
    unsupported_field: 'فیلڈ {{field}} تعاون یافتہ نہیں ہے',
    decimal_not_decimal128:
      '{{label}} کو بغیر نقصان کے Decimal128 میں تبدیل نہیں کیا جا سکتا۔',
  },
  invalid_model: 'defineMongooseModel سے بنایا گیا ماڈل دینا ضروری ہے',
  plain_object_requires_model: 'عام آبجیکٹ کے لیے ماڈل دینا ضروری ہے',
  record_already_exists: 'ریکارڈ پہلے سے موجود ہے',
  index: {
    help_summary: 'MongoDB انڈیکسز ہم وقت ساز کریں',
    load_models: 'ماڈل فائلیں لوڈ کریں',
    diff: 'ہم وقت سازی کے انڈیکس چیک کریں',
    no_pending: 'ہم وقت سازی کے لیے کوئی انڈیکس نہیں',
    select_message: 'ہم وقت سازی کے لیے انڈیکس منتخب کریں',
    select_hint: '↑↓ حرکت · Space ایک/متعدد انتخاب · a سب منتخب · Enter جمع',
    confirm:
      'منتخب {{count}} انڈیکس ہم وقت ساز کریں؟ تصدیق کے لیے y، منسوخ کے لیے n دبائیں',
    cancelled: 'ہم وقت سازی منسوخ کر دی گئی',
    nothing_selected: 'کوئی انڈیکس منتخب نہیں کیا گیا',
    add: 'شامل کریں',
    drop: 'حذف کریں',
    not_connected: 'MongoDB منسلک نہیں؛ پہلے منسلک ہوں',
    not_tty: 'اس کمانڈ کو انٹرایکٹو ٹرمینل میں چلائیں',
    drop_task: '{{model}} کا انڈیکس {{name}} حذف کریں',
    create_task: '{{model}} کا انڈیکس {{name}} شامل کریں',
  },
});
