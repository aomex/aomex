import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fi-fi */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper ei saa olla tyhjä',
  empty_destination: 'destination ei saa olla tyhjä',
  invalid_ttl: 'ttl:n on oltava positiivinen kesto, saatiin: {{ttl}}',
  invalid_cooldown: 'cooldownin on oltava positiivinen kesto, saatiin: {{cooldown}}',
  invalid_max_attempts:
    'maxAttemptsin on oltava positiivinen kokonaisluku, saatiin: {{maxAttempts}}',
  invalid_code_length:
    'codeLengthin on oltava kokonaisluku välillä 4–12, saatiin: {{codeLength}}',
});
