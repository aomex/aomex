import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ar-EG */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: 'يجب أن يكون {{label}} من النوع Decimal128',
      not_in_range: 'يتجاوز {{label}} نطاق القيمة المسموح به',
    },
    objectId: {
      must_be_objectId: 'يجب أن يكون {{label}} من النوع ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'الحقل {{field}} غير مدعوم',
    decimal_not_decimal128: '{{label}} لا يمكن تحويله إلى Decimal128 دون فقدان الدقة',
  },
  invalid_model: 'يجب تمرير نموذج تم إنشاؤه بواسطة defineMongooseModel',
  plain_object_requires_model: 'يجب تمرير نموذج للكائن العادي',
  record_already_exists: 'السجل موجود بالفعل',
  index: {
    help_summary: 'مزامنة فهارس MongoDB',
    load_models: 'تحميل ملفات النماذج',
    diff: 'التحقق من الفهارس المطلوب مزامنتها',
    no_pending: 'لا توجد فهارس تحتاج إلى مزامنة',
    select_message: 'اختر الفهارس المراد مزامنتها',
    select_hint: '↑↓ للتنقل · المسافة تحديد فردي/متعدد · a تحديد الكل · Enter للإرسال',
    confirm: 'هل تريد مزامنة {{count}} من الفهارس المحددة؟ اضغط y للتأكيد و n للإلغاء',
    cancelled: 'تم إلغاء المزامنة',
    nothing_selected: 'لم يتم تحديد أي فهرس',
    add: 'إضافة',
    drop: 'حذف',
    not_connected: 'MongoDB غير متصل؛ اتصل أولاً',
    not_tty: 'شغّل هذا الأمر في طرفية تفاعلية',
    drop_task: 'حذف الفهرس {{name}} من {{model}}',
    create_task: 'إضافة الفهرس {{name}} إلى {{model}}',
  },
});
