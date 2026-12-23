import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** eu-ES */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Byte-tamaina baliogabea: {{value}}',
  invalid_duration: 'Iraupen baliogabea: {{value}}',
  missing_env: 'Ingurune-aldagaia falta da: {{name}}',
  locale_missing_default_export: 'Hizkuntza-paketeak ez du default export: {{file}}',
  locale_invalid_file: 'Hizkuntza-paketearen fitxategi-izen baliogabea: {{file}}',
});
