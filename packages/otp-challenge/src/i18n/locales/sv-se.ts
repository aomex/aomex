import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sv-se */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper får inte vara tom',
  empty_destination: 'destination får inte vara tom',
  invalid_ttl: 'ttl måste vara en positiv längd, mottaget: {{ttl}}',
  invalid_cooldown: 'cooldown måste vara en positiv längd, mottaget: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts måste vara ett positivt heltal, mottaget: {{maxAttempts}}',
  invalid_code_length:
    'codeLength måste vara ett heltal mellan 4 och 12, mottaget: {{codeLength}}',
});
