import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** sv-SE */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Ogiltig bytestorlek: {{value}}',
  invalid_duration: 'Ogiltig varaktighet: {{value}}',
  missing_env: 'Saknad miljövariabel: {{name}}',
  locale_missing_default_export: 'Språkpaketet saknar default export: {{file}}',
  locale_invalid_file: 'Ogiltigt filnamn för språkpaket: {{file}}',
});
