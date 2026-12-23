import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** fi-FI */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Virheellinen tavukoko: {{value}}',
  invalid_duration: 'Virheellinen kesto: {{value}}',
  missing_env: 'Puuttuva ympäristömuuttuja: {{name}}',
  locale_missing_default_export: 'Kielipaketista puuttuu default export: {{file}}',
  locale_invalid_file: 'Virheellinen kielipaketin tiedostonimi: {{file}}',
});
