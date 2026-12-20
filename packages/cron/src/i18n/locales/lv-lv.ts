import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lv-LV */
export default I18n.satisfies(zh).define({
  eject: 'Eksportēt ieplānoto uzdevumu sarakstu',
  start: 'Sāciet ieplānotu uzdevumu',
  stop: 'Pārtrauciet ieplānotos uzdevumus',
  stats: 'Pārbaudiet plānoto uzdevumu izpildes statusu',
  not_started: 'Ieplānotais uzdevums nav sākts, ports: {{port}}',
  invalid_cron_time:
    'Ieplānotā uzdevuma {{command}} cron izteiksme ir nederīga: {{time}}',
  invalid_port:
    'Ieplānotie uzdevumi izmanto nederīgu pakalpojuma portu: {{port}} (derīgs diapazons: 1-65535)',
  invalid_stuck_timeout:
    'Ieplānotā uzdevuma {{command}} iestrēgšanas laika limits ir nederīgs: {{timeout}} (jābūt lielākam par 0)',
  invalid_max_old_space_size:
    'Ieplānotā uzdevuma {{command}} maxOldSpaceSize ir nederīgs: {{size}} (jābūt veselam skaitlim, kas lielāks par 0, MiB)',
  invalid_max_old_space_size_percentage:
    'Ieplānotā uzdevuma {{command}} maxOldSpaceSize ir nederīgs: {{size}} (procentam jābūt lielākam par 0 un ne lielākam par 100, piemēram, 20%)',
  invalid_uv_threadpool_size:
    "Ieplānotā uzdevuma {{command}} uvThreadpoolSize ir nederīgs: {{size}} (jābūt veselam skaitlim no 1 līdz 1024 vai 'system')",
  invalid_v8_pool_size:
    "Ieplānotā uzdevuma {{command}} v8PoolSize ir nederīgs: {{size}} (jābūt veselam skaitlim no 1 līdz 16 vai 'system')",
  invalid_malloc_arena_max:
    "Ieplānotā uzdevuma {{command}} mallocArenaMax ir nederīgs: {{size}} (jābūt veselam skaitlim, kas lielāks par 0 vai 'system')",
  task_not_exited:
    'Ieplānotais uzdevums {{command}} neizgāja normāli un tika piespiedu kārtā pārtraukts',
  task_stuck_timeout:
    'Ieplānotais uzdevums {{command}} iestrēga ilgāk par {{timeout}} un tika piespiedu kārtā pārtraukts',
  task_round_failed:
    'Ieplānotais uzdevums {{command}} šajā kārtā neizdevās, un plānošana turpinās',
  task_lease_failed:
    'Ieplānotais uzdevums {{command}} neuzturēja sacensības un drīz mēģinās vēlreiz',
});
