import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** sk-SK */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Neplatná veľkosť v bajtoch: {{value}}',
  invalid_duration: 'Neplatné trvanie: {{value}}',
  missing_env: 'Chýbajúca premenná prostredia: {{name}}',
  locale_missing_default_export: 'Jazykový balík nemá default export: {{file}}',
  locale_invalid_file: 'Neplatný názov súboru jazykového balíka: {{file}}',
});
