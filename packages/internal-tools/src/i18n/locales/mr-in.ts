import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** mr-IN */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'अवैध बाइट आकार: {{value}}',
  invalid_duration: 'अवैध कालावधी: {{value}}',
  missing_env: 'पर्यावरण चल अनुपस्थित: {{name}}',
  locale_missing_default_export: 'भाषा पॅकमध्ये default export नाही: {{file}}',
  locale_invalid_file: 'भाषा पॅक फाइल नाव अवैध: {{file}}',
});
