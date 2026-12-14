import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ur-pk */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper خالی نہیں ہو سکتا',
  empty_destination: 'destination خالی نہیں ہو سکتا',
  invalid_ttl: 'ttl مثبت مدت ہونی چاہیے، موصول: {{ttl}}',
  invalid_cooldown: 'cooldown مثبت مدت ہونی چاہیے، موصول: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts مثبت عدد صحیح ہونا چاہیے، موصول: {{maxAttempts}}',
  invalid_code_length:
    'codeLength 4 سے 12 کے درمیان عدد صحیح ہونا چاہیے، موصول: {{codeLength}}',
});
