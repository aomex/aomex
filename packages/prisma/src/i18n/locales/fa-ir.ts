import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fa-IR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'کلاینت متد $transaction را ندارد',
  invalid_transaction_client: 'بازفراخوانی تراکنش یک کلاینت نامعتبر دریافت کرد',
  nested_transaction_unsupported:
    'کلاینت تراکنش فعلی از تراکنش‌های تودرتو پشتیبانی نمی‌کند',
  nested_transaction_array:
    'در تراکنشِ باز نمی‌توان از شکل آرایه استفاده کرد، از بازفراخوانی استفاده کنید',
  root_only_inside_transaction:
    'در جریان تراکنش نمی‌توان {{method}} را فراخوانی کرد؛ این فراخوانی به کلاینت بیرون از تراکنش منتقل نمی‌شود',
  invalid_transaction_input:
    'در تراکنشِ باز، آرگومان تراکنش باید یک تابع بازفراخوانی باشد',
  invalid_extends_result: '$extends باید یک شیء کلاینت برگرداند',
  missing_member: '{{method}} پیدا نشد',
  record_already_exists: 'رکورد از قبل وجود دارد',
});
