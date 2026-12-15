import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fa-IR */
export default I18n.satisfies(zh).define({
  wrong_type: 'مقدار از نوع نادرست است',
  not_integer: 'مقدار یک عدد صحیح نیست',
  single_flight_no_result: 'singleFlight نتیجه اشتراکی دریافت نکرد',
  atomic_keys_mismatch:
    'تعداد کلید اعلام‌شده توسط اسکریپت اتمی با تعداد داده‌شده یکسان نیست، اعلام‌شده {{expected}}، واقعی {{actual}}',
  atomic_key_not_allowed:
    'اسکریپت اتمی دسترسی به کلید اعلام‌نشده را ممنوع می‌کند: {{key}}',
  atomic_num_keys_invalid:
    'numKeys اسکریپت اتمی باید عدد صحیح نامنفی باشد، دریافت شد: {{numKeys}}',
  atomic_result_invalid: 'اسکریپت اتمی باید یک رشته برگرداند',
  atomic_flow_empty_steps: 'steps جریان اتمی نمی‌تواند خالی باشد',
  atomic_flow_bad_key: 'نمایه KEYS جریان اتمی نامعتبر است: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'نمایه ARGV جریان اتمی نامعتبر است: {{argv}}',
  atomic_flow_bad_ref: 'نام ref جریان اتمی نامعتبر است: {{ref}}',
  atomic_flow_missing_ref: 'جریان اتمی از ref بدون مقدار استفاده کرد: {{ref}}',
  atomic_flow_no_return: 'جریان اتمی return را اجرا نکرد',
  atomic_flow_bad_number:
    'جریان اتمی به مقداری برخورد کرد که نمی‌توان آن را عدد متناهی دانست: {{value}}',
  atomic_flow_bad_px:
    'زمان انقضای جریان اتمی باید عدد صحیح مثبت بر حسب میلی‌ثانیه باشد، دریافت شد: {{px}}',
  atomic_flow_bad_rank:
    'اندیس مجموعه مرتب جریان اتمی باید عدد صحیح باشد، دریافت شد: {{rank}}',
  atomic_flow_empty_cond: 'شرط and/or جریان اتمی نمی‌تواند خالی باشد',
  atomic_flow_duplicate_key: 'نام کلید جریان اتمی تکراری است: {{name}}',
  atomic_flow_unknown_key: 'جریان اتمی از نام کلید اعلام‌نشده استفاده کرد: {{name}}',
  atomic_flow_empty_key_name: 'نام کلید جریان اتمی نمی‌تواند خالی باشد',
  atomic_key_missing: 'جریان اتمی کلید را ندارد: {{name}}',
  atomic_flow_duplicate_argv: 'نام پارامتر جریان اتمی تکراری است: {{name}}',
  atomic_flow_unknown_argv: 'جریان اتمی از نام پارامتر اعلام‌نشده استفاده کرد: {{name}}',
  atomic_flow_empty_argv_name: 'نام پارامتر جریان اتمی نمی‌تواند خالی باشد',
  atomic_argv_missing: 'جریان اتمی پارامتر را ندارد: {{name}}',
});
