import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** he-il */
export default I18n.satisfies(zh).define({
  empty_key: 'key לא יכול להיות ריק',
  invalid_limit: 'limit חייב להיות מספר שלם חיובי, התקבל: {{limit}}',
  invalid_amount:
    'amount חייב להיות מספר שלם חיובי שאינו גדול מ-limit, התקבל: {{amount}}',
  invalid_window: 'window.duration חייב להיות משך חיובי, התקבל: {{duration}}',
  invalid_time_zone: 'window.timeZone אינו אזור זמן IANA תקף, התקבל: {{timeZone}}',
  atomic_payload_invalid: 'הסקריפט האטומי של המכסה החזיר תוצאה שלא ניתן לנתח',
});
