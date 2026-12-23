import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** fa-IR */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'اندازه بایت نامعتبر: {{value}}',
  invalid_duration: 'مدت نامعتبر: {{value}}',
  missing_env: 'متغیر محیطی موجود نیست: {{name}}',
  locale_missing_default_export: 'بسته زبان فاقد default export است: {{file}}',
  locale_invalid_file: 'نام پرونده بسته زبان نامعتبر است: {{file}}',
});
