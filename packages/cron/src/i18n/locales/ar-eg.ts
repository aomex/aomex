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
  task_not_exited: 'لم تخرج المهمة المجدولة {{command}} بشكل طبيعي، وتم إنهاؤها قسريًا',
  task_stuck_timeout:
    'تجاوزت المهمة المجدولة {{command}} مهلة التعطل {{timeout}} وتم إنهاؤها قسريًا',
  task_round_failed: 'فشلت المهمة المجدولة {{command}} في هذه الجولة، ويستمر الجدولة',
  task_lease_failed:
    'فشلت المهمة المجدولة {{command}} في الحفاظ على التنافس، وستُعاد المحاولة بعد قليل',
});
