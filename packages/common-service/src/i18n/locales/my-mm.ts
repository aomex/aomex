import { I18n } from '@aomex/internal-tools';
import { zh } from './zh-cn';

/** my-MM */
export default I18n.satisfies(zh).define({
  services_destroying: 'ဝန်ဆောင်မှုများ ပိတ်နေသည်၊ «{{key}}» ကို တင်၍မရပါ',
  invalid_service_export:
    'combineServices["{{key}}"]: Service အတန်း၊ default တင်ပို့မှု သို့မဟုတ် Service အတန်း တစ်ခုတည်းသာ တင်ပို့သော မော်ဂျူး လိုအပ်သည်',
});
