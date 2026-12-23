import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** sl-SI */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Neveljavna velikost v bajtih: {{value}}',
  invalid_duration: 'Neveljavno trajanje: {{value}}',
  missing_env: 'Manjkajoča okoljska spremenljivka: {{name}}',
  locale_missing_default_export: 'Jezikovni paket nima default export: {{file}}',
  locale_invalid_file: 'Neveljavno ime datoteke jezikovnega paketa: {{file}}',
});
