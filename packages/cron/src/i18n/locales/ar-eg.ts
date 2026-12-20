import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ar-EG */
export default I18n.satisfies(zh).define({
  eject: 'تصدير قائمة المهام المجدولة',
  start: 'ابدأ مهمة مجدولة',
  stop: 'إيقاف المهام المجدولة',
  stats: 'التحقق من حالة تنفيذ المهام المجدولة',
  not_started: 'لم يتم بدء المهمة المجدولة، المنفذ: {{port}}',
  invalid_cron_time: 'تعبير cron للمهمة المجدولة {{command}} غير صالح: {{time}}',
  invalid_port:
    'المهام المجدولة تستخدم منفذ خدمة غير صالح: {{port}} (النطاق الصالح: 1-65535)',
  invalid_stuck_timeout:
    'مهلة التعطل للمهمة المجدولة {{command}} غير صالحة: {{timeout}} (يجب أن تكون أكبر من 0)',
  invalid_max_old_space_size:
    'قيمة maxOldSpaceSize للمهمة المجدولة {{command}} غير صالحة: {{size}} (يجب أن تكون عددًا صحيحًا أكبر من 0، الوحدة MiB)',
  invalid_max_old_space_size_percentage:
    'قيمة maxOldSpaceSize للمهمة المجدولة {{command}} غير صالحة: {{size}} (يجب أن تكون النسبة أكبر من 0 ولا تتجاوز 100، مثل 20%)',
  invalid_uv_threadpool_size:
    "قيمة uvThreadpoolSize للمهمة المجدولة {{command}} غير صالحة: {{size}} (يجب أن تكون عددًا صحيحًا من 1 إلى 1024، أو 'system')",
  invalid_v8_pool_size:
    "قيمة v8PoolSize للمهمة المجدولة {{command}} غير صالحة: {{size}} (يجب أن تكون عددًا صحيحًا من 1 إلى 16، أو 'system')",
  invalid_malloc_arena_max:
    "قيمة mallocArenaMax للمهمة المجدولة {{command}} غير صالحة: {{size}} (يجب أن تكون عددًا صحيحًا أكبر من 0، أو 'system')",
  task_not_exited: 'لم تخرج المهمة المجدولة {{command}} بشكل طبيعي، وتم إنهاؤها قسريًا',
  task_stuck_timeout:
    'تجاوزت المهمة المجدولة {{command}} مهلة التعطل {{timeout}} وتم إنهاؤها قسريًا',
  task_round_failed: 'فشلت المهمة المجدولة {{command}} في هذه الجولة، ويستمر الجدولة',
  task_lease_failed:
    'فشلت المهمة المجدولة {{command}} في الحفاظ على التنافس، وستُعاد المحاولة بعد قليل',
});
