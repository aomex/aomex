import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ar-eg */
export default I18n.satisfies(zh).define({
  empty_pepper: 'لا يمكن أن يكون pepper فارغًا',
  empty_destination: 'لا يمكن أن يكون destination فارغًا',
  invalid_ttl: 'يجب أن يكون ttl مدة موجبة، المستلم: {{ttl}}',
  invalid_cooldown: 'يجب أن يكون cooldown مدة موجبة، المستلم: {{cooldown}}',
  invalid_max_attempts:
    'يجب أن يكون maxAttempts عددًا صحيحًا موجبًا، المستلم: {{maxAttempts}}',
  invalid_code_length:
    'يجب أن يكون codeLength عددًا صحيحًا من 4 إلى 12، المستلم: {{codeLength}}',
});
