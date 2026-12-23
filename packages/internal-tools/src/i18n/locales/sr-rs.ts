import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** sr-RS */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Неважећа величина у бајтовима: {{value}}',
  invalid_duration: 'Неважеће трајање: {{value}}',
  missing_env: 'Недостаје променљива окружења: {{name}}',
  locale_missing_default_export: 'Језички пакет нема default export: {{file}}',
  locale_invalid_file: 'Неважеће име датотеке језичког пакета: {{file}}',
});
