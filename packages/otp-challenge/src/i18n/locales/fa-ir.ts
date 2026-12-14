import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fa-ir */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper نمی‌تواند خالی باشد',
  empty_destination: 'destination نمی‌تواند خالی باشد',
  invalid_ttl: 'ttl باید یک مدت مثبت باشد، دریافت شد: {{ttl}}',
  invalid_cooldown: 'cooldown باید یک مدت مثبت باشد، دریافت شد: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts باید یک عدد صحیح مثبت باشد، دریافت شد: {{maxAttempts}}',
  invalid_code_length:
    'codeLength باید عددی صحیح بین ۴ تا ۱۲ باشد، دریافت شد: {{codeLength}}',
});
