import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** he-IL */
export default I18n.satisfies(zh).define({
  eject: 'ייצוא רשימת משימות מתוזמנת',
  start: 'התחל משימה מתוזמנת',
  stop: 'עצור משימות מתוזמנות',
  stats: 'בדוק את מצב הביצוע של משימות מתוזמנות',
  not_started: 'המשימה המתוזמנת לא הופעלה, יציאה: {{port}}',
  invalid_cron_time: 'ביטוי ה-cron של המשימה המתוזמנת {{command}} אינו חוקי: {{time}}',
  invalid_port:
    'המשימות המתוזמנות משתמשות ביציאת שירות לא חוקית: {{port}} (טווח חוקי: 1-65535)',
  invalid_stuck_timeout:
    'מגבלת הזמן לתקיעה של המשימה המתוזמנת {{command}} אינה תקינה: {{timeout}} (חייבת להיות גדולה מ-0)',
  task_not_exited: 'המשימה המתוזמנת {{command}} לא יצאה כראוי ונסגרה בכוח',
  task_stuck_timeout: 'המשימה המתוזמנת {{command}} נתקעה ליותר מ-{{timeout}} ונסגרה בכוח',
  task_round_failed: 'המשימה המתוזמנת {{command}} נכשלה בסבב הזה, והתזמון נמשך',
  task_lease_failed: 'המשימה המתוזמנת {{command}} לא שמרה על המרוץ, והניסיון יחזור בקרוב',
});
