import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** tk-TM */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Nädogry baýt ölçegi: {{value}}',
  invalid_duration: 'Nädogry dowamlylyk: {{value}}',
  missing_env: 'Daşky gurşaw üýtgeýjisi ýok: {{name}}',
  locale_missing_default_export: 'Dil paketinde default export ýok: {{file}}',
  locale_invalid_file: 'Dil paketiniň faýl ady nädogry: {{file}}',
});
