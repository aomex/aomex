import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ur-pk */
export default I18n.satisfies(zh).define({
  empty_key: 'key خالی نہیں ہو سکتا',
  invalid_limit: 'limit مثبت صحیح عدد ہونا چاہیے، موصول: {{limit}}',
  invalid_amount:
    'amount مثبت صحیح عدد ہونا چاہیے اور limit سے زیادہ نہیں ہو سکتا، موصول: {{amount}}',
  invalid_window: 'window.duration مثبت مدت ہونی چاہیے، موصول: {{duration}}',
  invalid_time_zone: 'window.timeZone درست IANA ٹائم زون نہیں ہے، موصول: {{timeZone}}',
  atomic_payload_invalid:
    'کوٹہ کے ایٹمی اسکرپٹ نے ایسا نتیجہ لوٹایا جسے پارس نہیں کیا جا سکتا',
});
