import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ka-GE */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'არასწორი ბაიტის ზომა: {{value}}',
  invalid_duration: 'არასწორი ხანგრძლივობა: {{value}}',
  missing_env: 'გარემოს ცვლადი აკლია: {{name}}',
  locale_missing_default_export: 'ენის პაკეტს არ აქვს default export: {{file}}',
  locale_invalid_file: 'ენის პაკეტის ფაილის სახელი არასწორია: {{file}}',
});
