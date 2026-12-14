import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mr-in */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper रिकामे असू शकत नाही',
  empty_destination: 'destination रिकामे असू शकत नाही',
  invalid_ttl: 'ttl धन कालावधी असणे आवश्यक आहे, मिळाले: {{ttl}}',
  invalid_cooldown: 'cooldown धन कालावधी असणे आवश्यक आहे, मिळाले: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts धन पूर्णांक असणे आवश्यक आहे, मिळाले: {{maxAttempts}}',
  invalid_code_length: 'codeLength 4–12 मधील पूर्णांक असणे आवश्यक आहे, मिळाले: {{codeLength}}',
});
