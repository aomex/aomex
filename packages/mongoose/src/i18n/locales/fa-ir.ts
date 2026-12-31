import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fa-IR */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} باید از نوع Decimal128 باشد',
      not_in_range: '{{label}} از محدوده مقدار مجاز فراتر می رود',
    },
    objectId: {
      must_be_objectId: '{{label}} باید از نوع ObjectId باشد',
    },
  },
  mongoose: {
    unsupported_field: 'فیلد {{field}} پشتیبانی نمی‌شود',
    decimal_not_decimal128:
      '{{label}} را نمی‌توان بدون از دست رفتن دقت به Decimal128 تبدیل کرد',
  },
  invalid_model: 'باید مدلی ارسال شود که با defineMongooseModel ساخته شده باشد',
  plain_object_requires_model: 'برای شیء معمولی باید مدل ارسال شود',
  record_already_exists: 'رکورد از قبل وجود دارد',
  index: {
    help_summary: 'همگام‌سازی ایندکس‌های MongoDB',
    load_models: 'بارگذاری فایل‌های مدل',
    diff: 'بررسی ایندکس‌های نیازمند همگام‌سازی',
    no_pending: 'ایندکسی برای همگام‌سازی وجود ندارد',
    select_message: 'ایندکس‌های مورد نظر برای همگام‌سازی را انتخاب کنید',
    select_hint: '↑↓ جابه‌جایی · فاصله انتخاب تکی/چندتایی · a انتخاب همه · Enter ارسال',
    confirm: '{{count}} ایندکس انتخاب‌شده همگام شود؟ برای تأیید y و برای لغو n را بزنید',
    cancelled: 'همگام‌سازی لغو شد',
    nothing_selected: 'هیچ ایندکسی انتخاب نشده است',
    add: 'افزودن',
    drop: 'حذف',
    not_connected: 'MongoDB متصل نیست؛ ابتدا وصل شوید',
    not_tty: 'این دستور را در ترمینال تعاملی اجرا کنید',
    drop_task: 'حذف ایندکس {{name}} از {{model}}',
    create_task: 'افزودن ایندکس {{name}} به {{model}}',
  },
});
