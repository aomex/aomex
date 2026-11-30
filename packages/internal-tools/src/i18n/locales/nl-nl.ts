import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** nl-NL */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Ongeldige bytegrootte: {{value}}',
  invalid_duration: 'Ongeldige duur: {{value}}',
  missing_env: 'Ontbrekende omgevingsvariabele: {{name}}',
});
