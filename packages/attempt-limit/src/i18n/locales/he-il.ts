import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** he-il */
export default I18n.satisfies(zh).define({
  empty_key: 'key לא יכול להיות ריק',
  invalid_limit: 'limit חייב להיות מספר שלם חיובי, התקבל: {{limit}}',
  invalid_window: 'window.duration חייב להיות משך חיובי, התקבל: {{duration}}',
  invalid_lockout: 'lockout חייב להיות משך חיובי, התקבל: {{lockout}}',
  invalid_window_mode: 'window.mode חייב להיות fixed או sliding, התקבל: {{mode}}',
  atomic_payload_invalid: 'הסקריפט האטומי של הגבלת הניסיונות החזיר תוצאה שלא ניתן לנתח',
});
