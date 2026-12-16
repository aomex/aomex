import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-pt */
export default I18n.satisfies(zh).define({
  empty_key: 'key não pode estar vazio',
  invalid_limit: 'limit deve ser um inteiro positivo, recebido: {{limit}}',
  invalid_amount:
    'amount deve ser um inteiro positivo não superior a limit, recebido: {{amount}}',
  invalid_window: 'window.duration deve ser uma duração positiva, recebido: {{duration}}',
  invalid_time_zone:
    'window.timeZone não é um fuso horário IANA válido, recebido: {{timeZone}}',
  atomic_payload_invalid:
    'O script atómico de quota devolveu um resultado que não pode ser analisado',
});
