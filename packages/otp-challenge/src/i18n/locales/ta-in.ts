import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ta-in */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper காலியாக இருக்கக்கூடாது',
  empty_destination: 'destination காலியாக இருக்கக்கூடாது',
  invalid_ttl: 'ttl நேர்மறை கால அளவாக இருக்க வேண்டும், பெற்றது: {{ttl}}',
  invalid_cooldown: 'cooldown நேர்மறை கால அளவாக இருக்க வேண்டும், பெற்றது: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts நேர்மறை முழு எண்ணாக இருக்க வேண்டும், பெற்றது: {{maxAttempts}}',
  invalid_code_length:
    'codeLength 4–12 இடையிலான முழு எண்ணாக இருக்க வேண்டும், பெற்றது: {{codeLength}}',
});
