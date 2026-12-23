import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ku-IQ */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'قەبارەی بایتی نادروست: {{value}}',
  invalid_duration: 'ماوەی نادروست: {{value}}',
  missing_env: 'گۆڕاوەی ژینگە ونە: {{name}}',
  locale_missing_default_export: 'پاکێجی زمان default export ـی نییە: {{file}}',
  locale_invalid_file: 'ناوی فایلی پاکێجی زمان نادروستە: {{file}}',
});
