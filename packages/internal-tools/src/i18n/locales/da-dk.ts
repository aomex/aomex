import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** da-DK */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Ugyldig bytestørrelse: {{value}}',
  invalid_duration: 'Ugyldig varighed: {{value}}',
  missing_env: 'Manglende miljøvariabel: {{name}}',
  locale_missing_default_export: 'Sprogpakken mangler default export: {{file}}',
  locale_invalid_file: 'Ugyldigt filnavn på sprogpakke: {{file}}',
});
