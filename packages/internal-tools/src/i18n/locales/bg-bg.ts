import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** bg-BG */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Невалиден размер в байтове: {{value}}',
  invalid_duration: 'Невалидна продължителност: {{value}}',
  missing_env: 'Липсваща променлива на средата: {{name}}',
  locale_missing_default_export: 'Езиковият пакет няма default export: {{file}}',
  locale_invalid_file: 'Невалидно име на файл на езиковия пакет: {{file}}',
});
