import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** he-il */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper לא יכול להיות ריק',
  empty_destination: 'destination לא יכול להיות ריק',
  invalid_ttl: 'ttl חייב להיות משך חיובי, התקבל: {{ttl}}',
  invalid_cooldown: 'cooldown חייב להיות משך חיובי, התקבל: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts חייב להיות מספר שלם חיובי, התקבל: {{maxAttempts}}',
  invalid_code_length: 'codeLength חייב להיות מספר שלם בין 4 ל-12, התקבל: {{codeLength}}',
});
