import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** az-AZ */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Yanlış bayt ölçüsü: {{value}}',
  invalid_duration: 'Yanlış müddət: {{value}}',
  missing_env: 'Ətraf mühit dəyişəni yoxdur: {{name}}',
  locale_missing_default_export: 'Dil paketində default export yoxdur: {{file}}',
  locale_invalid_file: 'Dil paketi fayl adı yanlışdır: {{file}}',
});
