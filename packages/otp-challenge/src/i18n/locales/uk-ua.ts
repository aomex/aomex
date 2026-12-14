import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uk-ua */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper не може бути порожнім',
  empty_destination: 'destination не може бути порожнім',
  invalid_ttl: 'ttl має бути додатною тривалістю, отримано: {{ttl}}',
  invalid_cooldown: 'cooldown має бути додатною тривалістю, отримано: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts має бути додатним цілим числом, отримано: {{maxAttempts}}',
  invalid_code_length:
    'codeLength має бути цілим числом від 4 до 12, отримано: {{codeLength}}',
});
