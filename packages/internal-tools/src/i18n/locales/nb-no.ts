import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** nb-NO */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Ugyldig bytestørrelse: {{value}}',
  invalid_duration: 'Ugyldig varighet: {{value}}',
  missing_env: 'Manglende miljøvariabel: {{name}}',
});
