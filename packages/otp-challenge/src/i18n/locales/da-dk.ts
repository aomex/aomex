import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** da-dk */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper må ikke være tom',
  empty_destination: 'destination må ikke være tom',
  invalid_ttl: 'ttl skal være en positiv varighed, modtaget: {{ttl}}',
  invalid_cooldown: 'cooldown skal være en positiv varighed, modtaget: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts skal være et positivt heltal, modtaget: {{maxAttempts}}',
  invalid_code_length:
    'codeLength skal være et heltal mellem 4 og 12, modtaget: {{codeLength}}',
});
