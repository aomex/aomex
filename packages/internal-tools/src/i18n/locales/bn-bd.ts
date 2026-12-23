import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** bn-BD */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'অবৈধ বাইট আকার: {{value}}',
  invalid_duration: 'অবৈধ সময়কাল: {{value}}',
  missing_env: 'পরিবেশ ভেরিয়েবল অনুপস্থিত: {{name}}',
  locale_missing_default_export: 'ভাষা প্যাকে default export নেই: {{file}}',
  locale_invalid_file: 'ভাষা প্যাকের ফাইলের নাম অবৈধ: {{file}}',
});
