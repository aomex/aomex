import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** my-MM */
export default I18n.satisfies(zh).define({
  validator: {
    file: {
      must_be_file: '{{label}} သည် ဖိုင်ဖြစ်ရပါမည်။',
      too_large: '{{label}} ဖိုင်သည် ကြီးလွန်းသည်။',
      unsupported_mimetype: 'ဖိုင်အမျိုးအစား {{label}} ကို ပံ့ပိုးမထားပါ။',
      invalid_mimetype_token: 'မမှန်ကန်သော မီဒီယာအမျိုးအစား သို့မဟုတ် ဖိုင်တိုးချဲ့မှု: {{token}}',
    },
  },
  response: {
    redirect: '{{url}} သို့ ပြန်ညွှန်းနေသည်',
  },
  request: {
    query_missing_content_type: 'QUERY တောင်းဆိုမှုတွင် Content-Type ပါရမည်',
  },
});
