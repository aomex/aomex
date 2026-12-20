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
  invalid_max_old_space_size:
    'Cron task {{command}} has an invalid maxOldSpaceSize: {{size}} (must be an integer greater than 0, in MiB)',
  invalid_max_old_space_size_percentage:
    'Cron task {{command}} has an invalid maxOldSpaceSize: {{size}} (percentage must be greater than 0 and up to 100, for example 20%)',
  invalid_uv_threadpool_size:
    "Cron task {{command}} has an invalid uvThreadpoolSize: {{size}} (must be an integer from 1 to 1024, or 'system')",
  invalid_v8_pool_size:
    "Cron task {{command}} has an invalid v8PoolSize: {{size}} (must be an integer from 1 to 16, or 'system')",
  invalid_malloc_arena_max:
    "Cron task {{command}} has an invalid mallocArenaMax: {{size}} (must be an integer greater than 0, or 'system')",
  task_not_exited: 'Cron task {{command}} did not exit normally and was force-killed',
  task_stuck_timeout:
    'Cron task {{command}} was stuck for more than {{timeout}} and was force-killed',
  task_round_failed: 'Cron task {{command}} failed this round, and scheduling continues',
  task_lease_failed:
    'Cron task {{command}} failed to maintain the race and will retry shortly',
});
