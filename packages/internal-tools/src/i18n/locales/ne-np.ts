import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ne-NP */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'अमान्य बाइट आकार: {{value}}',
  invalid_duration: 'अमान्य अवधि: {{value}}',
  missing_env: 'वातावरण चर हराइरहेको छ: {{name}}',
  locale_missing_default_export: 'भाषा प्याकमा default export छैन: {{file}}',
  locale_invalid_file: 'भाषा प्याक फाइल नाम अमान्य: {{file}}',
});
