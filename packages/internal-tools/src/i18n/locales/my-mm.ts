import { I18n } from '@i18nx/node';
import { zh } from './zh-cn';

/** my-MM */
export default I18n.satisfies(zh).define({
  invalid_bytes: 'မမှန်ကန်သော ဘိုက်အရွယ်အစား: {{value}}',
  invalid_duration: 'မမှန်ကန်သော ကြာချိန်: {{value}}',
  missing_env: 'ပတ်ဝန်းကျင် ကိန်းရှင် မရှိပါ: {{name}}',
  locale_missing_default_export: 'ဘာသာစကားပက်တွင် default export မရှိပါ: {{file}}',
  locale_invalid_file: 'ဘာသာစကားပက် ဖိုင်အမည် မမှန်ကန်ပါ: {{file}}',
});
