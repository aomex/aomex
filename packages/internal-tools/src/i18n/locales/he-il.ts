import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** he-IL */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'גודל בתים לא חוקי: {{value}}',
  invalid_duration: 'משך לא חוקי: {{value}}',
  missing_env: 'משתנה סביבה חסר: {{name}}',
  locale_missing_default_export: 'בחבילת השפה חסר default export: {{file}}',
  locale_invalid_file: 'שם קובץ חבילת השפה אינו חוקי: {{file}}',
});
