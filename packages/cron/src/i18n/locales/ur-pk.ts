import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ur-PK */
export default I18n.satisfies(zh).define({
  eject: 'طے شدہ کام کی فہرست برآمد کریں۔',
  start: 'ایک طے شدہ کام شروع کریں۔',
  stop: 'طے شدہ کاموں کو روکیں۔',
  stats: 'طے شدہ کاموں کے عمل کی حیثیت کو چیک کریں۔',
  not_started: 'طے شدہ کام شروع نہیں ہوا ہے، پورٹ: {{port}}',
  invalid_cron_time: 'طے شدہ کام {{command}} کا کرون اظہار غلط ہے: {{time}}',
  invalid_port: 'طے شدہ کاموں نے غلط سروس پورٹ استعمال کیا: {{port}} (درست حد: 1-65535)',
  invalid_stuck_timeout:
    'طے شدہ کام {{command}} کی اٹکنے کی مدت غلط ہے: {{timeout}} (0 سے بڑی ہونی چاہیے)',
  task_not_exited:
    'طے شدہ کام {{command}} عام طور پر ختم نہیں ہوا اور زبردستی بند کر دیا گیا',
  task_stuck_timeout:
    'طے شدہ کام {{command}} {{timeout}} سے زیادہ اٹک گیا اور زبردستی بند کر دیا گیا',
  task_round_failed: 'طے شدہ کام {{command}} اس دور میں ناکام رہا، شیڈولنگ جاری رہتی ہے',
  task_lease_failed:
    'طے شدہ کام {{command}} دوڑ برقرار نہ رکھ سکا، تھوڑی دیر بعد دوبارہ کوشش ہوگی',
});
