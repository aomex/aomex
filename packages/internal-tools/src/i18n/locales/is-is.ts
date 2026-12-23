import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** is-IS */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Ógild bætisstærð: {{value}}',
  invalid_duration: 'Ógild lengd: {{value}}',
  missing_env: 'Umhverfisbreyta vantar: {{name}}',
  locale_missing_default_export: 'Tungumálapakka vantar default export: {{file}}',
  locale_invalid_file: 'Ógilt skráarheiti tungumálapakka: {{file}}',
});
