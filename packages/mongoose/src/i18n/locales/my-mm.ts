import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** my-MM */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} သည် Decimal128 အမျိုးအစားဖြစ်ရမည်။',
      not_in_range: '{{label}} သည် ခွင့်ပြုထားသော တန်ဖိုးဘောင်ကို ကျော်လွန်နေပါသည်။',
    },
    objectId: {
      must_be_objectId: '{{label}} သည် ObjectId အမျိုးအစားဖြစ်ရပါမည်။',
    },
  },
  mongoose: {
    unsupported_field: 'အကွက် {{field}} ကို မပံ့ပိုးပါ',
    decimal_not_decimal128: '{{label}} ကို ဆုံးရှုံးမှုမရှိဘဲ Decimal128 သို့ ပြောင်း၍မရပါ။',
  },
  invalid_model: 'defineMongooseModel ဖြင့် ဖန်တီးထားသော မော်ဒယ်ကို ပေးရမည်',
  plain_object_requires_model: 'ရိုးရိုးအရာဝတ္ထုအတွက် မော်ဒယ် ပေးရမည်',
  record_already_exists: 'မှတ်တမ်း ရှိပြီးသားဖြစ်သည်',
  index: {
    help_summary: 'MongoDB အညွှန်းများကို စင့်ခ်လုပ်ရန်',
    load_models: 'မော်ဒယ်ဖိုင်များ ဖွင့်ရန်',
    diff: 'စင့်ခ်လုပ်ရမည့် အညွှန်းများ စစ်ရန်',
    no_pending: 'စင့်ခ်လုပ်ရန် အညွှန်း မရှိပါ',
    select_message: 'စင့်ခ်လုပ်မည့် အညွှန်းများကို ရွေးပါ',
    select_hint: '↑↓ ရွှေ့ · Space တစ်ခု/အများ ရွေး · a အားလုံးရွေး · Enter ပို့',
    confirm: 'ရွေးထားသော အညွှန်း {{count}} ခုကို စင့်ခ်လုပ်မလား။ အတည်ပြုရန် y၊ ပယ်ဖျက်ရန် n',
    cancelled: 'စင့်ခ်လုပ်ခြင်းကို ပယ်ဖျက်ပြီး',
    nothing_selected: 'အညွှန်း မရွေးရသေးပါ',
    add: 'ထည့်ရန်',
    drop: 'ဖျက်ရန်',
    not_connected: 'MongoDB မချိတ်ဆက်ရသေးပါ; အရင်ချိတ်ပါ',
    not_tty: 'ဤအမိန့်ကို အပြန်အလှန် terminal တွင် လုပ်ဆောင်ပါ',
    drop_task: '{{model}} ၏ အညွှန်း {{name}} ကို ဖျက်ရန်',
    create_task: '{{model}} ၏ အညွှန်း {{name}} ကို ထည့်ရန်',
  },
});
