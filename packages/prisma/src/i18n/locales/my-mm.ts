import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** my-MM */
export default I18n.satisfies(zh).define({
  missing_transaction: 'ကလိုင်းယင့်တွင် $transaction မက်သဒ် မရှိပါ',
  invalid_transaction_client: 'လုပ်ငန်းစဉ် ပြန်ခေါ်မှုက မမှန်ကန်သော ကလိုင်းယင့်ကို လက်ခံရရှိခဲ့သည်',
  nested_transaction_unsupported: 'လက်ရှိ လုပ်ငန်းစဉ် ကလိုင်းယင့်သည် အတွင်းလိုက် လုပ်ငန်းစဉ်များကို မပံ့ပိုးပါ',
  nested_transaction_array: 'ဖွင့်ပြီးသား လုပ်ငန်းစဉ်တွင် အခင်းအကျင်းပုံစံကို မသုံးနိုင်ပါ၊ ပြန်ခေါ်မှုကို သုံးပါ',
  root_only_inside_transaction:
    'လုပ်ငန်းစဉ် လုပ်ဆောင်နေစဉ် {{method}} ကို ခေါ်၍မရပါ။ ဤခေါ်ဆိုမှုသည် လုပ်ငန်းစဉ်ပြင်ပ ကလိုင်းယင့်သို့ မသွားပါ',
  invalid_transaction_input: 'ဖွင့်ပြီးသား လုပ်ငန်းစဉ်တွင် လုပ်ငန်းစဉ် အာဂျူမင့်သည် ပြန်ခေါ်ဖန်ရှင် ဖြစ်ရမည်',
  invalid_extends_result: '$extends သည် ကလိုင်းယင့်အရာဝတ္ထုကို ပြန်ပေးရမည်',
  missing_member: '{{method}} ကို ရှာမတွေ့ပါ',
  record_already_exists: 'မှတ်တမ်း ရှိပြီးသားဖြစ်သည်',
});
