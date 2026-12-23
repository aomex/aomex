import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** gl-ES */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Tamaño de bytes non válido: {{value}}',
  invalid_duration: 'Duración non válida: {{value}}',
  missing_env: 'Falta a variable de contorno: {{name}}',
  locale_missing_default_export: 'O paquete de idioma non ten default export: {{file}}',
  locale_invalid_file: 'Nome de ficheiro de paquete de idioma non válido: {{file}}',
});
