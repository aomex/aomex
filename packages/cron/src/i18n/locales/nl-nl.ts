import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nl-NL */
export default I18n.satisfies(zh).define({
  eject: 'Geplande takenlijst exporteren',
  start: 'Een geplande taak starten',
  stop: 'Stop geplande taken',
  stats: 'Controleer de uitvoeringsstatus van geplande taken',
  not_started: 'De geplande taak is niet gestart, poort: {{port}}',
  invalid_cron_time:
    'Ongeldige cron-expressie voor de geplande taak {{command}}: {{time}}',
  invalid_port:
    'De geplande taken gebruiken een ongeldige servicepoort: {{port}} (geldig bereik: 1-65535)',
  invalid_stuck_timeout:
    'Ongeldige time-out voor vastlopen van de geplande taak {{command}}: {{timeout}} (moet groter dan 0 zijn)',
  invalid_max_old_space_size:
    'Ongeldige maxOldSpaceSize van de geplande taak {{command}}: {{size}} (moet een geheel getal groter dan 0 zijn, in MiB)',
  invalid_max_old_space_size_percentage:
    'Ongeldige maxOldSpaceSize van de geplande taak {{command}}: {{size}} (het percentage moet groter zijn dan 0 en niet groter dan 100, bijvoorbeeld 20%)',
  invalid_uv_threadpool_size:
    "Ongeldige uvThreadpoolSize van de geplande taak {{command}}: {{size}} (moet een geheel getal van 1 tot 1024 zijn of 'system')",
  invalid_v8_pool_size:
    "Ongeldige v8PoolSize van de geplande taak {{command}}: {{size}} (moet een geheel getal van 1 tot 16 zijn of 'system')",
  invalid_malloc_arena_max:
    "Ongeldige mallocArenaMax van de geplande taak {{command}}: {{size}} (moet een geheel getal groter dan 0 zijn of 'system')",
  task_not_exited:
    'De geplande taak {{command}} is niet normaal afgesloten en is geforceerd beëindigd',
  task_stuck_timeout:
    'De geplande taak {{command}} is langer dan {{timeout}} vastgelopen en is geforceerd beëindigd',
  task_round_failed:
    'De geplande taak {{command}} is deze ronde mislukt, en de planning gaat door',
  task_lease_failed:
    'De geplande taak {{command}} kon de race niet in stand houden en probeert het zo opnieuw',
});
