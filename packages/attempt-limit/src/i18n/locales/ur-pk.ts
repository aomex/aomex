import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ur-pk */
export default I18n.satisfies(zh).define({
  empty_key: 'key خالی نہیں ہو سکتا',
  invalid_limit: 'limit مثبت عدد صحیح ہونا چاہیے، موصول: {{limit}}',
  invalid_window: 'window.duration مثبت مدت ہونی چاہیے، موصول: {{duration}}',
  invalid_lockout: 'lockout مثبت مدت ہونی چاہیے، موصول: {{lockout}}',
  invalid_window_mode: 'window.mode fixed یا sliding ہونا چاہیے، موصول: {{mode}}',
  atomic_payload_invalid:
    'کوشش کی حد کے ایٹمی اسکرپٹ نے ایسا نتیجہ لوٹایا جسے پارس نہیں کیا جا سکتا',
});
