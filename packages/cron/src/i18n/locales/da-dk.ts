import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** da-DK */
export default I18n.satisfies(zh).define({
  eject: 'Eksporter liste over planlagte opgaver',
  start: 'Start en planlagt opgave',
  stop: 'Stop planlagte opgaver',
  stats: 'Tjek udførelsesstatus for planlagte opgaver',
  not_started: 'Den planlagte opgave er ikke startet, port: {{port}}',
  invalid_cron_time:
    'Ugyldigt cron-udtryk for den planlagte opgave {{command}}: {{time}}',
  invalid_port:
    'De planlagte opgaver bruger en ugyldig tjenesteport: {{port}} (gyldigt interval: 1-65535)',
  invalid_stuck_timeout:
    'Ugyldig timeout for den fastlåste opgave {{command}}: {{timeout}} (skal være større end 0)',
  invalid_max_old_space_size:
    'Ugyldigt maxOldSpaceSize for den planlagte opgave {{command}}: {{size}} (skal være et heltal større end 0, i MiB)',
  invalid_max_old_space_size_percentage:
    'Ugyldigt maxOldSpaceSize for den planlagte opgave {{command}}: {{size}} (procenten skal være større end 0 og højst 100, f.eks. 20%)',
  invalid_uv_threadpool_size:
    "Ugyldigt uvThreadpoolSize for den planlagte opgave {{command}}: {{size}} (skal være et heltal fra 1 til 1024 eller 'system')",
  invalid_v8_pool_size:
    "Ugyldigt v8PoolSize for den planlagte opgave {{command}}: {{size}} (skal være et heltal fra 1 til 16 eller 'system')",
  invalid_malloc_arena_max:
    "Ugyldigt mallocArenaMax for den planlagte opgave {{command}}: {{size}} (skal være et heltal større end 0 eller 'system')",
  task_not_exited:
    'Den planlagte opgave {{command}} afsluttede ikke normalt og blev tvangslukket',
  task_stuck_timeout:
    'Den planlagte opgave {{command}} sad fast i mere end {{timeout}} og blev tvangslukket',
  task_round_failed:
    'Den planlagte opgave {{command}} mislykkedes i denne runde, og planlægningen fortsætter',
  task_lease_failed:
    'Den planlagte opgave {{command}} kunne ikke opretholde kapløbet og prøver igen om lidt',
});
