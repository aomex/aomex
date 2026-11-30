import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** el-GR */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Μη έγκυρο μέγεθος byte: {{value}}',
  invalid_duration: 'Μη έγκυρη διάρκεια: {{value}}',
  missing_env: 'Λείπει μεταβλητή περιβάλλοντος: {{name}}',
});
