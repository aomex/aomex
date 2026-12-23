import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** pt-PT */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Tamanho em bytes inválido: {{value}}',
  invalid_duration: 'Duração inválida: {{value}}',
  missing_env: 'Variável de ambiente em falta: {{name}}',
  locale_missing_default_export: 'O pacote de idioma não tem default export: {{file}}',
  locale_invalid_file: 'Nome de ficheiro de pacote de idioma inválido: {{file}}',
});
