import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** gl-es */
export default I18n.satisfies(zh).define({
  empty_key: 'key non pode estar baleiro',
  invalid_limit: 'limit debe ser un enteiro positivo, recibido: {{limit}}',
  invalid_window:
    'window.duration debe ser unha duración positiva, recibido: {{duration}}',
  invalid_lockout: 'lockout debe ser unha duración positiva, recibido: {{lockout}}',
  invalid_window_mode: 'window.mode debe ser fixed ou sliding, recibido: {{mode}}',
  atomic_payload_invalid:
    'O script atómico do límite de intentos devolveu un resultado que non se pode analizar',
});
