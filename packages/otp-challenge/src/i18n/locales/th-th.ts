import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** th-th */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper ต้องไม่ว่างเปล่า',
  empty_destination: 'destination ต้องไม่ว่างเปล่า',
  invalid_ttl: 'ttl ต้องเป็นระยะเวลาที่เป็นบวก ได้รับ: {{ttl}}',
  invalid_cooldown: 'cooldown ต้องเป็นระยะเวลาที่เป็นบวก ได้รับ: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts ต้องเป็นจำนวนเต็มบวก ได้รับ: {{maxAttempts}}',
  invalid_code_length: 'codeLength ต้องเป็นจำนวนเต็ม 4–12 ได้รับ: {{codeLength}}',
});
