import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** he-IL */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} חייב להיות מסוג Decimal128',
      not_in_range: '{{label}} חורג מטווח הערכים המותר',
    },
    objectId: {
      must_be_objectId: '{{label}} חייב להיות מסוג ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'השדה {{field}} אינו נתמך',
    decimal_not_decimal128: 'לא ניתן להמיר את {{label}} ל-Decimal128 ללא אובדן',
  },
  invalid_model: 'יש להעביר מודל שנוצר באמצעות defineMongooseModel',
  plain_object_requires_model: 'יש להעביר מודל עבור אובייקט רגיל',
  record_already_exists: 'הרשומה כבר קיימת',
  index: {
    help_summary: 'סנכרון אינדקסי MongoDB',
    load_models: 'טעינת קובצי מודל',
    diff: 'בדיקת אינדקסים לסנכרון',
    no_pending: 'אין אינדקסים לסנכרון',
    select_message: 'בחרו אינדקסים לסנכרון',
    select_hint: '↑↓ תזוזה · רווח בחירה יחידה/מרובה · a בחירת הכול · Enter שליחה',
    confirm: 'לסנכרן את {{count}} האינדקסים שנבחרו؟ y לאישור, n לביטול',
    cancelled: 'הסנכרון בוטל',
    nothing_selected: 'לא נבחרו אינדקסים',
    add: 'הוספה',
    drop: 'מחיקה',
    not_connected: 'MongoDB אינו מחובר; התחברו תחילה',
    not_tty: 'הריצו פקודה זו במסוף אינטראקטיבי',
    drop_task: 'מחיקת האינדקס {{name}} של {{model}}',
    create_task: 'הוספת האינדקס {{name}} של {{model}}',
  },
});
