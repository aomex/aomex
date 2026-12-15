import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** my-MM */
export default I18n.satisfies(zh).define({
  wrong_type: 'တန်ဖိုးသည် အမျိုးအစားမမှန်ပါ။',
  not_integer: 'တန်ဖိုးသည် ကိန်းပြည့်မဟုတ်ပါ။',
  single_flight_no_result: 'singleFlight သည် မျှဝေထားသော ရလဒ်ကို မရရှိခဲ့ပါ',
  atomic_keys_mismatch:
    'အက်တမ်စခရစ်ပ်ကြေညာထားသော သော့အရေအတွက် ပေးထားသောအရေအတွက်နှင့် မကိုက်ညီပါ၊ ကြေညာ {{expected}}၊ အမှန် {{actual}}',
  atomic_key_not_allowed: 'အက်တမ်စခရစ်ပ်သည် မကြေညာထားသော သော့ကို ဝင်ရောက်ခွင့်မပြုပါ: {{key}}',
  atomic_num_keys_invalid:
    'အက်တမ်စခရစ်ပ်၏ numKeys သည် အနှုတ်မဟုတ်သော ကိန်းပြည့်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{numKeys}}',
  atomic_result_invalid: 'အက်တမ်စခရစ်ပ်သည် စာသားပြန်ပေးရမည်',
  atomic_flow_empty_steps: 'အက်တမ်စီးဆင်းမှု၏ steps သည် အလွတ်မဖြစ်ရ',
  atomic_flow_bad_key: 'အက်တမ်စီးဆင်းမှု၏ KEYS အညွှန်း မမှန်ပါ: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'အက်တမ်စီးဆင်းမှု၏ ARGV အညွှန်း မမှန်ပါ: {{argv}}',
  atomic_flow_bad_ref: 'အက်တမ်စီးဆင်းမှု၏ ref အမည် မမှန်ပါ: {{ref}}',
  atomic_flow_missing_ref: 'အက်တမ်စီးဆင်းမှုသည် တန်ဖိုးမသတ်မှတ်ရသေးသော ref ကို သုံးခဲ့သည်: {{ref}}',
  atomic_flow_no_return: 'အက်တမ်စီးဆင်းမှုသည် return ကို မလုပ်ဆောင်ခဲ့ပါ',
  atomic_flow_bad_number: 'အက်တမ်စီးဆင်းမှုသည် ကန့်သတ်ကိန်းအဖြစ် သုံး၍မရသော တန်ဖိုးနှင့် တွေ့ခဲ့သည်: {{value}}',
  atomic_flow_bad_px:
    'အက်တမ်စီးဆင်းမှု၏ သက်တမ်းကုန်ချိန်သည် အပေါင်းကိန်းပြည့် မီလီစက္ကန့်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{px}}',
  atomic_flow_bad_rank: 'အက်တမ်စီးဆင်းမှု၏ စီထားသော အစုအညွှန်းသည် ကိန်းပြည့်ဖြစ်ရမည်၊ ရရှိသည်မှာ: {{rank}}',
  atomic_flow_empty_cond: 'အက်တမ်စီးဆင်းမှု၏ and/or အခြေအနေသည် အလွတ်မဖြစ်ရ',
  atomic_flow_duplicate_key: 'အက်တမ်စီးဆင်းမှု၏ သော့အမည် ထပ်နေသည်: {{name}}',
  atomic_flow_unknown_key: 'အက်တမ်စီးဆင်းမှုသည် မကြေညာထားသော သော့အမည်ကို သုံးခဲ့သည်: {{name}}',
  atomic_flow_empty_key_name: 'အက်တမ်စီးဆင်းမှု၏ သော့အမည်သည် အလွတ်မဖြစ်ရ',
  atomic_key_missing: 'အက်တမ်စီးဆင်းမှုတွင် သော့မရှိပါ: {{name}}',
  atomic_flow_duplicate_argv: 'အက်တမ်စီးဆင်းမှု၏ ပါရာမီတာအမည် ထပ်နေသည်: {{name}}',
  atomic_flow_unknown_argv: 'အက်တမ်စီးဆင်းမှုသည် မကြေညာထားသော ပါရာမီတာအမည်ကို သုံးခဲ့သည်: {{name}}',
  atomic_flow_empty_argv_name: 'အက်တမ်စီးဆင်းမှု၏ ပါရာမီတာအမည်သည် အလွတ်မဖြစ်ရ',
  atomic_argv_missing: 'အက်တမ်စီးဆင်းမှုတွင် ပါရာမီတာမရှိပါ: {{name}}',
});
