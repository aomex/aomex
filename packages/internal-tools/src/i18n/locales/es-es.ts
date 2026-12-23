import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** es-ES */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Tamaño de bytes no válido: {{value}}',
  invalid_duration: 'Duración no válida: {{value}}',
  missing_env: 'Falta la variable de entorno: {{name}}',
  locale_missing_default_export: 'El paquete de idioma no tiene default export: {{file}}',
  locale_invalid_file: 'Nombre de archivo de paquete de idioma no válido: {{file}}',
});
