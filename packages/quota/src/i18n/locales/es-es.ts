import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** es-es */
export default I18n.satisfies(zh).define({
  empty_key: 'key no debe estar vacío',
  invalid_limit: 'limit debe ser un entero positivo, recibido: {{limit}}',
  invalid_amount:
    'amount debe ser un entero positivo no mayor que limit, recibido: {{amount}}',
  invalid_window:
    'window.duration debe ser una duración positiva, recibido: {{duration}}',
  invalid_time_zone: 'window.timeZone no es una zona IANA válida, recibido: {{timeZone}}',
  atomic_payload_invalid:
    'El script atómico de cuota devolvió un resultado que no se puede analizar',
});
