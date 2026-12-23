import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** mk-MK */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Неважечка големина во бајти: {{value}}',
  invalid_duration: 'Неважечко времетраење: {{value}}',
  missing_env: 'Недостасува променлива на окружувањето: {{name}}',
  locale_missing_default_export: 'Јазичниот пакет нема default export: {{file}}',
  locale_invalid_file: 'Неважечко име на датотека на јазичниот пакет: {{file}}',
});
