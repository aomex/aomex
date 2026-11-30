import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** be-BY */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Няправільны памер у байтах: {{value}}',
  invalid_duration: 'Няправільная працягласць: {{value}}',
  missing_env: 'Адсутнічае зменная асяроддзя: {{name}}',
});
