import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nb-no */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper kan ikke være tom',
  empty_destination: 'destination kan ikke være tom',
  invalid_ttl: 'ttl må være en positiv varighet, mottatt: {{ttl}}',
  invalid_cooldown: 'cooldown må være en positiv varighet, mottatt: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts må være et positivt heltall, mottatt: {{maxAttempts}}',
  invalid_code_length:
    'codeLength må være et heltall mellom 4 og 12, mottatt: {{codeLength}}',
});
