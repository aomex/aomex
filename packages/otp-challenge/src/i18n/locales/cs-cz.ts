import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** cs-cz */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper nesmí být prázdný',
  empty_destination: 'destination nesmí být prázdný',
  invalid_ttl: 'ttl musí být kladná doba trvání, obdrženo: {{ttl}}',
  invalid_cooldown: 'cooldown musí být kladná doba trvání, obdrženo: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts musí být kladné celé číslo, obdrženo: {{maxAttempts}}',
  invalid_code_length:
    'codeLength musí být celé číslo od 4 do 12, obdrženo: {{codeLength}}',
});
