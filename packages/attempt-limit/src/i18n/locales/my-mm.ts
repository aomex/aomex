import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** my-mm */
export default I18n.satisfies(zh).define({
  empty_key: 'key သည် ဗလာမဖြစ်ရ',
  invalid_limit: 'limit သည် အပေါင်းကိန်းပြည့်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{limit}}',
  invalid_window: 'window.duration သည် အပေါင်းကြာချိန်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{duration}}',
  invalid_lockout: 'lockout သည် အပေါင်းကြာချိန်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{lockout}}',
  invalid_window_mode: 'window.mode သည် fixed သို့မဟုတ် sliding ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{mode}}',
  atomic_payload_invalid: 'ကြိုးပမ်းကန့်သတ်မှု၏ အက်တမ်စခရစ်ပ်သည် ခွဲခြမ်းစိတ်ဖြာ၍မရသော ရလဒ်ကို ပြန်ပေးခဲ့သည်',
});
