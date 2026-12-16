import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** my-mm */
export default I18n.satisfies(zh).define({
  empty_key: 'key သည် ဗလာ မဖြစ်ရပါ',
  invalid_limit: 'limit သည် အပေါင်းကိန်းပြည့်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{limit}}',
  invalid_amount: 'amount သည် limit မကျော်သော အပေါင်းကိန်းပြည့်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{amount}}',
  invalid_window: 'window.duration သည် အပေါင်းကြာချိန်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{duration}}',
  invalid_time_zone: 'window.timeZone သည် တရားဝင် IANA အချိန်ဇုန် မဟုတ်ပါ၊ ရရှိသည်မှာ: {{timeZone}}',
  atomic_payload_invalid: 'ခွင့်ပြုချက်၏ အက်တမ်စခရစ်ပ်သည် ခွဲခြမ်းစိတ်ဖြာ၍မရသော ရလဒ်ကို ပြန်ပေးခဲ့သည်',
});
