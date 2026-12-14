import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kmr-iq */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper nikare vala be',
  empty_destination: 'destination nikare vala be',
  invalid_ttl: 'ttl divê demeke erênî be, hat wergirtin: {{ttl}}',
  invalid_cooldown: 'cooldown divê demeke erênî be, hat wergirtin: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts divê hejmareke temam a erênî be, hat wergirtin: {{maxAttempts}}',
  invalid_code_length:
    'codeLength divê hejmareke temam di navbera 4–12 de be, hat wergirtin: {{codeLength}}',
});
