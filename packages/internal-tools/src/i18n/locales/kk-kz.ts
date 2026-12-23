import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** kk-KZ */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Жарамсыз байт өлшемі: {{value}}',
  invalid_duration: 'Жарамсыз ұзақтық: {{value}}',
  missing_env: 'Қоршаған орта айнымалысы жоқ: {{name}}',
  locale_missing_default_export: 'Тіл бумасында default export жоқ: {{file}}',
  locale_invalid_file: 'Тіл бумасы файлының атауы жарамсыз: {{file}}',
});
