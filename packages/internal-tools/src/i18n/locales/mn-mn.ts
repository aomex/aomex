import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** mn-MN */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Буруу байтын хэмжээ: {{value}}',
  invalid_duration: 'Буруу хугацаа: {{value}}',
  missing_env: 'Орчны хувьсагч байхгүй: {{name}}',
  locale_missing_default_export: 'Хэлний багцад default export байхгүй: {{file}}',
  locale_invalid_file: 'Хэлний багцын файлын нэр буруу: {{file}}',
});
