import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ar-EG */
export default I18n.satisfies(zh).define({
  missing_transaction: 'العميل يفتقد الأسلوب transaction',
  invalid_transaction_client: 'استدعاء المعاملة استلم عميلاً غير صالح',
  nested_transaction_unsupported: 'عميل المعاملة الحالي لا يدعم المعاملات المتداخلة',
  root_only_inside_transaction:
    'لا يمكن استدعاء {{method}} أثناء معاملة نشطة؛ لن يُحوَّل الاستدعاء إلى العميل خارج المعاملة',
  invalid_transaction_input: 'داخل معاملة مفتوحة يجب أن تكون الوسيطة دالة استدعاء',
  missing_member: 'تعذر العثور على {{method}}',
  record_already_exists: 'السجل موجود بالفعل',
  invalid_table: 'يجب تمرير كائن جدول Drizzle',
  invalid_output_entity: 'يجب تمرير جدول أو طريقة عرض Drizzle',
  invalid_enum: 'يجب تمرير تعداد Drizzle',
  invalid_column_value: 'قيمة العمود غير صالحة',
});
