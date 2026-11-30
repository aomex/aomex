import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ur-PK */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'غیر درست بائٹ سائز: {{value}}',
  invalid_duration: 'غیر درست مدت: {{value}}',
  missing_env: 'ماحولیاتی متغیر موجود نہیں: {{name}}',
});
