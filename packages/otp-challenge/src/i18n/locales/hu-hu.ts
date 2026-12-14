import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hu-hu */
export default I18n.satisfies(zh).define({
  empty_pepper: 'a pepper nem lehet üres',
  empty_destination: 'a destination nem lehet üres',
  invalid_ttl: 'a ttl-nek pozitív időtartamnak kell lennie, kapott: {{ttl}}',
  invalid_cooldown:
    'a cooldownnak pozitív időtartamnak kell lennie, kapott: {{cooldown}}',
  invalid_max_attempts:
    'a maxAttemptsnek pozitív egésznek kell lennie, kapott: {{maxAttempts}}',
  invalid_code_length:
    'a codeLengthnek 4 és 12 közötti egésznek kell lennie, kapott: {{codeLength}}',
});
