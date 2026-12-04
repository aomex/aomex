import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

export const en = I18n.satisfies(zh).define({
  eject: 'Eject cron tasks to crontab',
  start: 'Start cron tasks',
  stop: 'Stop scheduled tasks',
  stats: 'Show cron tasks stats',
  not_started: 'cron not started with port: {{port}}',
  invalid_cron_time: 'Cron task {{command}} has an invalid cron expression: {{time}}',
  invalid_port:
    'Cron tasks are using an invalid server port: {{port}} (valid range: 1-65535)',
  invalid_stuck_timeout:
    'Cron task {{command}} has an invalid stuck timeout: {{timeout}} (must be greater than 0)',
  task_not_exited: 'Cron task {{command}} did not exit normally and was force-killed',
  task_stuck_timeout:
    'Cron task {{command}} was stuck for more than {{timeout}} and was force-killed',
  task_round_failed: 'Cron task {{command}} failed this round, and scheduling continues',
  task_lease_failed:
    'Cron task {{command}} failed to maintain the race and will retry shortly',
});
