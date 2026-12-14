import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-pt */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper não pode estar vazio',
  empty_destination: 'destination não pode estar vazio',
  invalid_ttl: 'ttl deve ser uma duração positiva, recebido: {{ttl}}',
  invalid_cooldown: 'cooldown deve ser uma duração positiva, recebido: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts deve ser um inteiro positivo, recebido: {{maxAttempts}}',
  invalid_code_length:
    'codeLength deve ser um inteiro entre 4 e 12, recebido: {{codeLength}}',
});
