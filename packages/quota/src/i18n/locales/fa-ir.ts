import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fa-ir */
export default I18n.satisfies(zh).define({
  empty_key: 'key نمی‌تواند خالی باشد',
  invalid_limit: 'limit باید عدد صحیح مثبت باشد، دریافت‌شده: {{limit}}',
  invalid_amount:
    'amount باید عدد صحیح مثبتی باشد که از limit بیشتر نباشد، دریافت‌شده: {{amount}}',
  invalid_window: 'window.duration باید مدت مثبت باشد، دریافت‌شده: {{duration}}',
  invalid_time_zone:
    'window.timeZone یک منطقه زمانی IANA معتبر نیست، دریافت‌شده: {{timeZone}}',
  atomic_payload_invalid: 'اسکریپت اتمی سهمیه نتیجه‌ای برگرداند که قابل تجزیه نیست',
});
