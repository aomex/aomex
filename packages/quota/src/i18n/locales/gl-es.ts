import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** gl-es */
export default I18n.satisfies(zh).define({
  empty_key: 'key non pode estar baleiro',
  invalid_limit: 'limit debe ser un enteiro positivo, recibido: {{limit}}',
  invalid_amount:
    'amount debe ser un enteiro positivo non maior que limit, recibido: {{amount}}',
  invalid_window:
    'window.duration debe ser unha duración positiva, recibido: {{duration}}',
  invalid_time_zone:
    'window.timeZone non é unha zona horaria IANA válida, recibido: {{timeZone}}',
  atomic_payload_invalid:
    'O script atómico de cota devolveu un resultado que non se pode analizar',
});
