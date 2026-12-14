import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** be-by */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper не можа быць пустым',
  empty_destination: 'destination не можа быць пустым',
  invalid_ttl: 'ttl павінен быць дадатнай працягласцю, атрымана: {{ttl}}',
  invalid_cooldown: 'cooldown павінен быць дадатнай працягласцю, атрымана: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts павінен быць дадатным цэлым, атрымана: {{maxAttempts}}',
  invalid_code_length:
    'codeLength павінен быць цэлым ад 4 да 12, атрымана: {{codeLength}}',
});
