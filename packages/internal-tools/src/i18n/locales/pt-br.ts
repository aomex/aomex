import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** pt-BR */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Tamanho em bytes inválido: {{value}}',
  invalid_duration: 'Duração inválida: {{value}}',
  missing_env: 'Variável de ambiente ausente: {{name}}',
  locale_missing_default_export: 'O pacote de idioma não tem default export: {{file}}',
  locale_invalid_file: 'Nome de arquivo de pacote de idioma inválido: {{file}}',
});
