import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** he-IL */
export default I18n.satisfies(zh).define({
  missing_transaction: 'ללקוח חסרה המתודה transaction',
  invalid_transaction_client: 'קריאת ההתקשרות של העסקה קיבלה לקוח לא חוקי',
  nested_transaction_unsupported: 'לקוח העסקה הנוכחי אינו תומך בעסקאות מקוננות',
  root_only_inside_transaction:
    'לא ניתן לקרוא ל-{{method}} בזמן עסקה פעילה; הקריאה לא תועבר ללקוח שמחוץ לעסקה',
  invalid_transaction_input: 'בתוך עסקה פתוחה הארגומנט חייב להיות פונקציית התקשרות',
  missing_member: 'לא ניתן למצוא את {{method}}',
  record_already_exists: 'הרשומה כבר קיימת',
  invalid_table: 'יש להעביר אובייקט טבלת Drizzle',
  invalid_output_entity: 'יש להעביר טבלה או תצוגה של Drizzle',
  invalid_enum: 'יש להעביר enum של Drizzle',
  invalid_column_value: 'ערך העמודה אינו חוקי',
});
