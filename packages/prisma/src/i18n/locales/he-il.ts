import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** he-IL */
export default I18n.satisfies(zh).define({
  missing_transaction: 'ללקוח חסרה המתודה $transaction',
  invalid_transaction_client: 'הקריאה החוזרת של הטרנזקציה קיבלה לקוח לא תקין',
  nested_transaction_unsupported: 'לקוח הטרנזקציה הנוכחי אינו תומך בטרנזקציות מקוננות',
  nested_transaction_array:
    'לא ניתן להשתמש בצורת המערך בתוך טרנזקציה שכבר פתוחה, השתמשו בקריאה חוזרת',
  root_only_inside_transaction:
    'לא ניתן לקרוא ל-{{method}} בזמן שטרנזקציה פעילה; הקריאה לא תועבר ללקוח שמחוץ לטרנזקציה',
  invalid_transaction_input:
    'בתוך טרנזקציה שכבר פתוחה, ארגומנט הטרנזקציה חייב להיות פונקציית קריאה חוזרת',
  invalid_extends_result: '$extends חייב להחזיר אובייקט לקוח',
  missing_member: 'לא נמצא {{method}}',
  record_already_exists: 'הרשומה כבר קיימת',
});
