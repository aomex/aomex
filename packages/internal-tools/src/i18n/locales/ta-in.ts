import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ta-IN */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'தவறான பைட் அளவு: {{value}}',
  invalid_duration: 'தவறான கால அளவு: {{value}}',
  missing_env: 'சூழல் மாறி இல்லை: {{name}}',
  locale_missing_default_export: 'மொழி தொகுப்பில் default export இல்லை: {{file}}',
  locale_invalid_file: 'மொழி தொகுப்பு கோப்பு பெயர் தவறானது: {{file}}',
});
