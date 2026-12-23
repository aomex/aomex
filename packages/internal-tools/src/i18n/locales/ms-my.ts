import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ms-MY */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Saiz bait tidak sah: {{value}}',
  invalid_duration: 'Tempoh tidak sah: {{value}}',
  missing_env: 'Pembolehubah persekitaran tiada: {{name}}',
  locale_missing_default_export: 'Pakej bahasa tiada default export: {{file}}',
  locale_invalid_file: 'Nama fail pakej bahasa tidak sah: {{file}}',
});
