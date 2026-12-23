import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ga-IE */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'Méid beart neamhbhailí: {{value}}',
  invalid_duration: 'Fad neamhbhailí: {{value}}',
  missing_env: 'Athróg timpeallachta ar iarraidh: {{name}}',
  locale_missing_default_export: 'Níl default export sa phacáiste teanga: {{file}}',
  locale_invalid_file: 'Ainm comhaid pacáiste teanga neamhbhailí: {{file}}',
});
