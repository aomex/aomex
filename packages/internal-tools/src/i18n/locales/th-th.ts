import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** th-TH */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'ขนาดไบต์ไม่ถูกต้อง: {{value}}',
  invalid_duration: 'ระยะเวลาไม่ถูกต้อง: {{value}}',
  missing_env: 'ไม่มีตัวแปรสภาพแวดล้อม: {{name}}',
  locale_missing_default_export: 'ชุดภาษาไม่มี default export: {{file}}',
  locale_invalid_file: 'ชื่อไฟล์ชุดภาษาไม่ถูกต้อง: {{file}}',
});
