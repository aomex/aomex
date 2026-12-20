import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** my-MM */
export default I18n.satisfies(zh).define({
  eject: 'စီစဉ်ထားသော အလုပ်စာရင်းကို ထုတ်ယူပါ။',
  start: 'စီစဉ်ထားသော အလုပ်တစ်ခုကို စတင်ပါ။',
  stop: 'စီစဉ်ထားသော အလုပ်များကို ရပ်ပါ။',
  stats: 'စီစဉ်ထားသည့်အလုပ်များ၏ အကောင်အထည်ဖော်မှုအခြေအနေကို စစ်ဆေးပါ။',
  not_started: 'စီစဉ်ထားသော လုပ်ဆောင်စရာကို မစတင်ရသေးပါ၊ ဆိပ်ကမ်း- {{port}}',
  invalid_cron_time: 'အချိန်ဇယားတင်အလုပ် {{command}} ၏ cron ဖော်ပြချက် မမှန်ကန်ပါ: {{time}}',
  invalid_port:
    'အချိန်ဇယားတင်အလုပ်များသည် မမှန်ကန်သော ဝန်ဆောင်မှုပို့တ်ကို အသုံးပြုထားသည်: {{port}} (အကျုံးဝင်သော အပိုင်းအခြား: 1-65535)',
  invalid_stuck_timeout:
    'အချိန်ဇယားတင်အလုပ် {{command}} ၏ ရပ်တန့်ချိန်ကန့်သတ်ချက် မမှန်ကန်ပါ: {{timeout}} (၀ ထက်ကြီးရမည်)',
  invalid_max_old_space_size:
    'အချိန်ဇယားတင်အလုပ် {{command}} ၏ maxOldSpaceSize မမှန်ကန်ပါ: {{size}} (၀ ထက်ကြီးသော ကိန်းပြည့် ဖြစ်ရမည်၊ ယူနစ် MiB)',
  invalid_max_old_space_size_percentage:
    'အချိန်ဇယားတင်အလုပ် {{command}} ၏ maxOldSpaceSize မမှန်ကန်ပါ: {{size}} (ရာခိုင်နှုန်းသည် ၀ ထက်ကြီးပြီး ၁၀၀ ထက်မပိုရ၊ ဥပမာ ၂၀%)',
  invalid_uv_threadpool_size:
    "အချိန်ဇယားတင်အလုပ် {{command}} ၏ uvThreadpoolSize မမှန်ကန်ပါ: {{size}} (၁ မှ ၁၀၂၄ အထိ ကိန်းပြည့် ဖြစ်ရမည်၊ သို့မဟုတ် 'system')",
  invalid_v8_pool_size:
    "အချိန်ဇယားတင်အလုပ် {{command}} ၏ v8PoolSize မမှန်ကန်ပါ: {{size}} (၁ မှ ၁၆ အထိ ကိန်းပြည့် ဖြစ်ရမည်၊ သို့မဟုတ် 'system')",
  invalid_malloc_arena_max:
    "အချိန်ဇယားတင်အလုပ် {{command}} ၏ mallocArenaMax မမှန်ကန်ပါ: {{size}} (၀ ထက်ကြီးသော ကိန်းပြည့် ဖြစ်ရမည်၊ သို့မဟုတ် 'system')",
  task_not_exited: 'အချိန်ဇယားတင်အလုပ် {{command}} သည် ပုံမှန်မထွက်ဘဲ အတင်းရပ်ဆိုင်းခဲ့သည်',
  task_stuck_timeout:
    'အချိန်ဇယားတင်အလုပ် {{command}} သည် {{timeout}} ထက်ပို၍ ရပ်တန့်နေသဖြင့် အတင်းရပ်ဆိုင်းခဲ့သည်',
  task_round_failed: 'အချိန်ဇယားတင်အလုပ် {{command}} သည် ဤအလှည့်တွင် မအောင်မြင်ပါ၊ အချိန်ဇယားဆက်လုပ်သည်',
  task_lease_failed: 'အချိန်ဇယားတင်အလုပ် {{command}} သည် ပြိုင်ဆိုင်မှုကို မထိန်းနိုင်သဖြင့် မကြာမီ ပြန်ကြိုးစားမည်',
});
