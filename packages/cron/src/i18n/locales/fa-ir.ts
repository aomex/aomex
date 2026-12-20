import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fa-IR */
export default I18n.satisfies(zh).define({
  eject: 'لیست وظایف برنامه ریزی شده را صادر کنید',
  start: 'یک کار برنامه ریزی شده را شروع کنید',
  stop: 'کارهای برنامه ریزی شده را متوقف کنید',
  stats: 'وضعیت اجرای وظایف برنامه ریزی شده را بررسی کنید',
  not_started: 'کار برنامه ریزی شده شروع نشده است، پورت: {{port}}',
  invalid_cron_time: 'عبارت cron وظیفه زمان‌بندی‌شده {{command}} نامعتبر است: {{time}}',
  invalid_port:
    'وظایف زمان‌بندی‌شده از پورت سرویس نامعتبر استفاده کرده‌اند: {{port}} (محدوده معتبر: 1-65535)',
  invalid_stuck_timeout:
    'مهلت گیر کردن وظیفه زمان‌بندی‌شده {{command}} نامعتبر است: {{timeout}} (باید بزرگ‌تر از ۰ باشد)',
  invalid_max_old_space_size:
    'maxOldSpaceSize وظیفه زمان‌بندی‌شده {{command}} نامعتبر است: {{size}} (باید عدد صحیح بزرگ‌تر از ۰ باشد، واحد MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize وظیفه زمان‌بندی‌شده {{command}} نامعتبر است: {{size}} (درصد باید بزرگ‌تر از ۰ و حداکثر ۱۰۰ باشد، مثلاً ۲۰%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize وظیفه زمان‌بندی‌شده {{command}} نامعتبر است: {{size}} (باید عدد صحیح از ۱ تا ۱۰۲۴ باشد یا 'system')",
  invalid_v8_pool_size:
    "v8PoolSize وظیفه زمان‌بندی‌شده {{command}} نامعتبر است: {{size}} (باید عدد صحیح از ۱ تا ۱۶ باشد یا 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax وظیفه زمان‌بندی‌شده {{command}} نامعتبر است: {{size}} (باید عدد صحیح بزرگ‌تر از ۰ باشد یا 'system')",
  task_not_exited:
    'وظیفه زمان‌بندی‌شده {{command}} به‌صورت عادی خارج نشد و به‌اجبار خاتمه یافت',
  task_stuck_timeout:
    'وظیفه زمان‌بندی‌شده {{command}} بیش از {{timeout}} گیر کرد و به‌اجبار خاتمه یافت',
  task_round_failed:
    'وظیفه زمان‌بندی‌شده {{command}} در این دور ناموفق بود و زمان‌بندی ادامه دارد',
  task_lease_failed:
    'وظیفه زمان‌بندی‌شده {{command}} رقابت را نگه نداشت و کمی بعد دوباره تلاش می‌کند',
});
