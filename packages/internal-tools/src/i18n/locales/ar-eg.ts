import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ar-EG */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'حجم بايت غير صالح: {{value}}',
  invalid_duration: 'مدة غير صالحة: {{value}}',
  missing_env: 'متغير بيئة مفقود: {{name}}',
});
