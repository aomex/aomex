import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** cs-CZ */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Neplatná velikost v bajtech: {{value}}',
  invalid_duration: 'Neplatná doba trvání: {{value}}',
  missing_env: 'Chybějící proměnná prostředí: {{name}}',
  locale_missing_default_export: 'Jazykový balíček nemá default export: {{file}}',
  locale_invalid_file: 'Neplatný název souboru jazykového balíčku: {{file}}',
});
