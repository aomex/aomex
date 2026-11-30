import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** sl-SI */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Neveljavna velikost v bajtih: {{value}}',
  invalid_duration: 'Neveljavno trajanje: {{value}}',
  missing_env: 'Manjkajoča okoljska spremenljivka: {{name}}',
});
