import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fa-ir */
export default I18n.satisfies(zh).define({
  empty_key: 'key نمی‌تواند خالی باشد',
  invalid_limit: 'limit باید یک عدد صحیح مثبت باشد، دریافت شد: {{limit}}',
  invalid_window: 'window.duration باید یک مدت مثبت باشد، دریافت شد: {{duration}}',
  invalid_lockout: 'lockout باید یک مدت مثبت باشد، دریافت شد: {{lockout}}',
  invalid_window_mode: 'window.mode باید fixed یا sliding باشد، دریافت شد: {{mode}}',
  atomic_payload_invalid:
    'اسکریپت اتمی محدودیت تلاش نتیجه‌ای برگرداند که قابل تجزیه نیست',
});
