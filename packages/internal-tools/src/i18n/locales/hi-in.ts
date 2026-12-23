import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** hi-IN */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'अमान्य बाइट आकार: {{value}}',
  invalid_duration: 'अमान्य अवधि: {{value}}',
  missing_env: 'पर्यावरण चर अनुपस्थित: {{name}}',
  locale_missing_default_export: 'भाषा पैक में default export नहीं है: {{file}}',
  locale_invalid_file: 'भाषा पैक फ़ाइल नाम अमान्य: {{file}}',
});
