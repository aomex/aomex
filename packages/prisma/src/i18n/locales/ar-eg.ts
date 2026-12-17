import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ar-EG */
export default I18n.satisfies(zh).define({
  missing_transaction: 'العميل يفتقد طريقة $transaction',
  invalid_transaction_client: 'رد نداء المعاملة استلم عميلاً غير صالح',
  nested_transaction_unsupported: 'عميل المعاملة الحالي لا يدعم المعاملات المتداخلة',
  nested_transaction_array:
    'لا يمكن استخدام صيغة المصفوفة داخل معاملة مفتوحة بالفعل، استخدم رد نداء بدلاً من ذلك',
  root_only_inside_transaction:
    'لا يمكن استدعاء {{method}} أثناء تنفيذ المعاملة، ولن يُنقل هذا الاستدعاء إلى العميل خارج المعاملة',
  invalid_transaction_input:
    'داخل معاملة مفتوحة بالفعل، يجب أن يكون وسيط المعاملة دالة رد نداء',
  invalid_extends_result: 'يجب أن تُرجع $extends كائن عميل',
  missing_member: 'تعذر العثور على {{method}}',
  record_already_exists: 'السجل موجود بالفعل',
});
