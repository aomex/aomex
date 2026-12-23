import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** uz-UZ */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Yaroqsiz bayt hajmi: {{value}}',
  invalid_duration: 'Yaroqsiz davomiylik: {{value}}',
  missing_env: 'Muhit o‘zgaruvchisi yo‘q: {{name}}',
  locale_missing_default_export: 'Til paketida default export yo‘q: {{file}}',
  locale_invalid_file: 'Til paketi fayl nomi yaroqsiz: {{file}}',
});
