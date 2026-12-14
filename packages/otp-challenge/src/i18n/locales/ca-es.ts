import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ca-es */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper no pot estar buit',
  empty_destination: 'destination no pot estar buit',
  invalid_ttl: 'ttl ha de ser una durada positiva, rebut: {{ttl}}',
  invalid_cooldown: 'cooldown ha de ser una durada positiva, rebut: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts ha de ser un enter positiu, rebut: {{maxAttempts}}',
  invalid_code_length:
    'codeLength ha de ser un enter d’entre 4 i 12, rebut: {{codeLength}}',
});
