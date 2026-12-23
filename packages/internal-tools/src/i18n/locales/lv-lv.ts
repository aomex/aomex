import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** lv-LV */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Nederīgs baitu izmērs: {{value}}',
  invalid_duration: 'Nederīgs ilgums: {{value}}',
  missing_env: 'Trūkst vides mainīgā: {{name}}',
  locale_missing_default_export: 'Valodas pakotnei nav default export: {{file}}',
  locale_invalid_file: 'Nederīgs valodas pakotnes faila nosaukums: {{file}}',
});
