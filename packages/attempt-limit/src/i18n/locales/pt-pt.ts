import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-pt */
export default I18n.satisfies(zh).define({
  empty_key: 'key não pode estar vazio',
  invalid_limit: 'limit deve ser um inteiro positivo, recebido: {{limit}}',
  invalid_window: 'window.duration deve ser uma duração positiva, recebido: {{duration}}',
  invalid_lockout: 'lockout deve ser uma duração positiva, recebido: {{lockout}}',
  invalid_window_mode: 'window.mode deve ser fixed ou sliding, recebido: {{mode}}',
  atomic_payload_invalid:
    'O script atómico do limite de tentativas devolveu um resultado que não pode ser analisado',
});
