import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ro-ro */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper nu poate fi gol',
  empty_destination: 'destination nu poate fi gol',
  invalid_ttl: 'ttl trebuie să fie o durată pozitivă, primit: {{ttl}}',
  invalid_cooldown: 'cooldown trebuie să fie o durată pozitivă, primit: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts trebuie să fie un întreg pozitiv, primit: {{maxAttempts}}',
  invalid_code_length:
    'codeLength trebuie să fie un întreg între 4 și 12, primit: {{codeLength}}',
});
