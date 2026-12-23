import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** id-ID */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Ukuran byte tidak valid: {{value}}',
  invalid_duration: 'Durasi tidak valid: {{value}}',
  missing_env: 'Variabel lingkungan tidak ada: {{name}}',
  locale_missing_default_export: 'Paket bahasa tidak memiliki default export: {{file}}',
  locale_invalid_file: 'Nama file paket bahasa tidak valid: {{file}}',
});
