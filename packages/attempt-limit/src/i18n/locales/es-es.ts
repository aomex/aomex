import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** es-es */
export default I18n.satisfies(zh).define({
  empty_key: 'key no debe estar vacío',
  invalid_limit: 'limit debe ser un entero positivo, recibido: {{limit}}',
  invalid_window:
    'window.duration debe ser una duración positiva, recibido: {{duration}}',
  invalid_lockout: 'lockout debe ser una duración positiva, recibido: {{lockout}}',
  invalid_window_mode: 'window.mode debe ser fixed o sliding, recibido: {{mode}}',
  atomic_payload_invalid:
    'El script atómico del límite de intentos devolvió un resultado que no se puede analizar',
});
