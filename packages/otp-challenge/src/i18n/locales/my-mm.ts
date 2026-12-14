import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** my-mm */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper သည် ဗလာမဖြစ်ရ',
  empty_destination: 'destination သည် ဗလာမဖြစ်ရ',
  invalid_ttl: 'ttl သည် အပေါင်းကြာချိန်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{ttl}}',
  invalid_cooldown: 'cooldown သည် အပေါင်းကြာချိန်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts သည် အပေါင်းကိန်းပြည့်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{maxAttempts}}',
  invalid_code_length: 'codeLength သည် ၄–၁၂ ကိန်းပြည့်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{codeLength}}',
});
