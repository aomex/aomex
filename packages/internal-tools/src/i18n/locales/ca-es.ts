import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ca-ES */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Mida de bytes no vàlida: {{value}}',
  invalid_duration: 'Durada no vàlida: {{value}}',
  missing_env: "Falta la variable d'entorn: {{name}}",
});
