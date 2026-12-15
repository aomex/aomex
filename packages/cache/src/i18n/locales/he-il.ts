import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** he-IL */
export default I18n.satisfies(zh).define({
  wrong_type: 'הערך הוא מסוג שגוי',
  not_integer: 'הערך אינו מספר שלם',
  single_flight_no_result: 'singleFlight לא קיבל תוצאה משותפת',
  atomic_keys_mismatch:
    'מספר המפתחות שהוכרז בסקריפט האטומי אינו תואם למספר שהועבר, הוכרז {{expected}}, בפועל {{actual}}',
  atomic_key_not_allowed: 'הסקריפט האטומי אוסר גישה למפתח שלא הוכרז: {{key}}',
  atomic_num_keys_invalid:
    'numKeys של הסקריפט האטומי חייב להיות מספר שלם שאינו שלילי, התקבל: {{numKeys}}',
  atomic_result_invalid: 'הסקריפט האטומי חייב להחזיר מחרוזת',
  atomic_flow_empty_steps: 'steps של הזרימה האטומית לא יכול להיות ריק',
  atomic_flow_bad_key:
    'אינדקס KEYS של הזרימה האטומית אינו תקין: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'אינדקס ARGV של הזרימה האטומית אינו תקין: {{argv}}',
  atomic_flow_bad_ref: 'שם ref של הזרימה האטומית אינו תקין: {{ref}}',
  atomic_flow_missing_ref: 'הזרימה האטומית השתמשה ב-ref שלא הוקצה: {{ref}}',
  atomic_flow_no_return: 'הזרימה האטומית לא ביצעה return',
  atomic_flow_bad_number:
    'הזרימה האטומית נתקלה בערך שלא ניתן להשתמש בו כמספר סופי: {{value}}',
  atomic_flow_bad_px:
    'זמן התפוגה של הזרימה האטומית חייב להיות מספר שלם חיובי במילישניות, התקבל: {{px}}',
  atomic_flow_bad_rank:
    'האינדקס של הקבוצה הממוינת בזרימה האטומית חייב להיות מספר שלם, התקבל: {{rank}}',
  atomic_flow_empty_cond: 'תנאי and/or של הזרימה האטומית לא יכול להיות ריק',
  atomic_flow_duplicate_key: 'שם המפתח בזרימה האטומית כפול: {{name}}',
  atomic_flow_unknown_key: 'הזרימה האטומית השתמשה בשם מפתח שלא הוכרז: {{name}}',
  atomic_flow_empty_key_name: 'שם המפתח בזרימה האטומית לא יכול להיות ריק',
  atomic_key_missing: 'בזרימה האטומית חסר המפתח: {{name}}',
  atomic_flow_duplicate_argv: 'שם הפרמטר בזרימה האטומית כפול: {{name}}',
  atomic_flow_unknown_argv: 'הזרימה האטומית השתמשה בשם פרמטר שלא הוכרז: {{name}}',
  atomic_flow_empty_argv_name: 'שם הפרמטר בזרימה האטומית לא יכול להיות ריק',
  atomic_argv_missing: 'בזרימה האטומית חסר הפרמטר: {{name}}',
});
