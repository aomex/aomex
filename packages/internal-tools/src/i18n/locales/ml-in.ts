import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** ml-IN */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'അസാധുവായ ബൈറ്റ് വലുപ്പം: {{value}}',
  invalid_duration: 'അസാധുവായ ദൈർഘ്യം: {{value}}',
  missing_env: 'പരിസ്ഥിതി വേരിയബിൾ കാണുന്നില്ല: {{name}}',
  locale_missing_default_export: 'ഭാഷാ പാക്കേജിൽ default export ഇല്ല: {{file}}',
  locale_invalid_file: 'ഭാഷാ പാക്കേജ് ഫയൽ നാമം അസാധുവാണ്: {{file}}',
});
