import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sk-sk */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper nesmie byť prázdny',
  empty_destination: 'destination nesmie byť prázdny',
  invalid_ttl: 'ttl musí byť kladné trvanie, prijaté: {{ttl}}',
  invalid_cooldown: 'cooldown musí byť kladné trvanie, prijaté: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts musí byť kladné celé číslo, prijaté: {{maxAttempts}}',
  invalid_code_length:
    'codeLength musí byť celé číslo od 4 do 12, prijaté: {{codeLength}}',
});
