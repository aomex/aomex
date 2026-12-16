import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-br */
export default I18n.satisfies(zh).define({
  empty_key: 'key não deve estar vazio',
  invalid_limit: 'limit deve ser um inteiro positivo, recebido: {{limit}}',
  invalid_amount:
    'amount deve ser um inteiro positivo não maior que limit, recebido: {{amount}}',
  invalid_window: 'window.duration deve ser uma duração positiva, recebido: {{duration}}',
  invalid_time_zone: 'window.timeZone não é um fuso IANA válido, recebido: {{timeZone}}',
  atomic_payload_invalid:
    'O script atômico de cota retornou um resultado que não pode ser analisado',
});
