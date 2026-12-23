import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ur-PK */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'غیر درست بائٹ سائز: {{value}}',
  invalid_duration: 'غیر درست مدت: {{value}}',
  missing_env: 'ماحولیاتی متغیر موجود نہیں: {{name}}',
  locale_missing_default_export: 'زبان پیک میں default export نہیں ہے: {{file}}',
  locale_invalid_file: 'زبان پیک فائل نام غلط ہے: {{file}}',
});
