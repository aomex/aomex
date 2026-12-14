import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** es-es */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper no debe estar vacío',
  empty_destination: 'destination no debe estar vacío',
  invalid_ttl: 'ttl debe ser una duración positiva, recibido: {{ttl}}',
  invalid_cooldown: 'cooldown debe ser una duración positiva, recibido: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts debe ser un entero positivo, recibido: {{maxAttempts}}',
  invalid_code_length:
    'codeLength debe ser un entero de 4 a 12, recibido: {{codeLength}}',
});
