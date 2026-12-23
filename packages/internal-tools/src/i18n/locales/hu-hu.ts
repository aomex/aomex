import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** hu-HU */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Érvénytelen bájtméret: {{value}}',
  invalid_duration: 'Érvénytelen időtartam: {{value}}',
  missing_env: 'Hiányzó környezeti változó: {{name}}',
  locale_missing_default_export: 'A nyelvi csomagból hiányzik a default export: {{file}}',
  locale_invalid_file: 'Érvénytelen nyelvi csomag fájlnév: {{file}}',
});
