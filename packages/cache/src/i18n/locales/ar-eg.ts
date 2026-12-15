import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ar-EG */
export default I18n.satisfies(zh).define({
  wrong_type: 'القيمة من النوع غير الصحيح',
  not_integer: 'القيمة ليست عددًا صحيحًا',
  single_flight_no_result: 'لم يحصل singleFlight على نتيجة مشتركة',
  atomic_keys_mismatch:
    'عدد المفاتيح الذي أعلنه السكربت الذري لا يطابق العدد المُمرَّر، المُعلَن {{expected}}، الفعلي {{actual}}',
  atomic_key_not_allowed: 'يمنع السكربت الذري الوصول إلى مفتاح غير مُعلَن: {{key}}',
  atomic_num_keys_invalid:
    'يجب أن يكون numKeys في السكربت الذري عددًا صحيحًا غير سالب، المستلم: {{numKeys}}',
  atomic_result_invalid: 'يجب أن يُرجع السكربت الذري سلسلة نصية',
  atomic_flow_empty_steps: 'لا يمكن أن تكون steps في التدفق الذري فارغة',
  atomic_flow_bad_key:
    'فهرس KEYS في التدفق الذري غير صالح: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'فهرس ARGV في التدفق الذري غير صالح: {{argv}}',
  atomic_flow_bad_ref: 'اسم ref في التدفق الذري غير صالح: {{ref}}',
  atomic_flow_missing_ref: 'استخدم التدفق الذري ref لم تُسنَد إليه قيمة: {{ref}}',
  atomic_flow_no_return: 'لم ينفّذ التدفق الذري return',
  atomic_flow_bad_number: 'واجه التدفق الذري قيمة لا يمكن استخدامها كعدد منتهٍ: {{value}}',
  atomic_flow_bad_px:
    'يجب أن يكون وقت انتهاء التدفق الذري عددًا صحيحًا موجبًا من المللي ثانية، المستلم: {{px}}',
  atomic_flow_bad_rank:
    'يجب أن يكون فهرس المجموعة المرتبة للتدفق الذري عددًا صحيحًا، المستلم: {{rank}}',
  atomic_flow_empty_cond: 'لا يمكن أن يكون شرط and/or في التدفق الذري فارغًا',
  atomic_flow_duplicate_key: 'اسم المفتاح في التدفق الذري مكرر: {{name}}',
  atomic_flow_unknown_key: 'استخدم التدفق الذري اسم مفتاح غير مُعلَن: {{name}}',
  atomic_flow_empty_key_name: 'لا يمكن أن يكون اسم المفتاح في التدفق الذري فارغًا',
  atomic_key_missing: 'يفتقد التدفق الذري المفتاح: {{name}}',
  atomic_flow_duplicate_argv: 'اسم المعامل في التدفق الذري مكرر: {{name}}',
  atomic_flow_unknown_argv: 'استخدم التدفق الذري اسم معامل غير مُعلَن: {{name}}',
  atomic_flow_empty_argv_name: 'لا يمكن أن يكون اسم المعامل في التدفق الذري فارغًا',
  atomic_argv_missing: 'يفتقد التدفق الذري المعامل: {{name}}',
});
