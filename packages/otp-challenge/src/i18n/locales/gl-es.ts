import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** gl-es */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper non pode estar baleiro',
  empty_destination: 'destination non pode estar baleiro',
  invalid_ttl: 'ttl debe ser unha duración positiva, recibido: {{ttl}}',
  invalid_cooldown: 'cooldown debe ser unha duración positiva, recibido: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts debe ser un enteiro positivo, recibido: {{maxAttempts}}',
  invalid_code_length:
    'codeLength debe ser un enteiro entre 4 e 12, recibido: {{codeLength}}',
});
