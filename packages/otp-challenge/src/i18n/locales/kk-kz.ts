import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kk-kz */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper бос болмауы керек',
  empty_destination: 'destination бос болмауы керек',
  invalid_ttl: 'ttl оң ұзақтық болуы керек, алынды: {{ttl}}',
  invalid_cooldown: 'cooldown оң ұзақтық болуы керек, алынды: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts оң бүтін сан болуы керек, алынды: {{maxAttempts}}',
  invalid_code_length:
    'codeLength 4–12 аралығындағы бүтін сан болуы керек, алынды: {{codeLength}}',
});
