import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ml-in */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper ശൂന്യമായിരിക്കരുത്',
  empty_destination: 'destination ശൂന്യമായിരിക്കരുത്',
  invalid_ttl: 'ttl ഒരു ധനാത്മക കാലയളവായിരിക്കണം, ലഭിച്ചത്: {{ttl}}',
  invalid_cooldown: 'cooldown ഒരു ധനാത്മക കാലയളവായിരിക്കണം, ലഭിച്ചത്: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts ഒരു ധനാത്മക പൂർണസംഖ്യയായിരിക്കണം, ലഭിച്ചത്: {{maxAttempts}}',
  invalid_code_length:
    'codeLength 4–12 ന് ഇടയിലുള്ള പൂർണസംഖ്യയായിരിക്കണം, ലഭിച്ചത്: {{codeLength}}',
});
