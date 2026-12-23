import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** vi-VN */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Kích thước byte không hợp lệ: {{value}}',
  invalid_duration: 'Thời lượng không hợp lệ: {{value}}',
  missing_env: 'Thiếu biến môi trường: {{name}}',
  locale_missing_default_export: 'Gói ngôn ngữ thiếu default export: {{file}}',
  locale_invalid_file: 'Tên tệp gói ngôn ngữ không hợp lệ: {{file}}',
});
