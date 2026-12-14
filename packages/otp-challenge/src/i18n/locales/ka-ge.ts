import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ka-ge */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper არ შეიძლება იყოს ცარიელი',
  empty_destination: 'destination არ შეიძლება იყოს ცარიელი',
  invalid_ttl: 'ttl უნდა იყოს დადებითი ხანგრძლივობა, მიღებულია: {{ttl}}',
  invalid_cooldown: 'cooldown უნდა იყოს დადებითი ხანგრძლივობა, მიღებულია: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts უნდა იყოს დადებითი მთელი რიცხვი, მიღებულია: {{maxAttempts}}',
  invalid_code_length:
    'codeLength უნდა იყოს მთელი რიცხვი 4–12, მიღებულია: {{codeLength}}',
});
