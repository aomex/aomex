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
  task_not_exited:
    'De geplande taak {{command}} is niet normaal afgesloten en is geforceerd beëindigd',
  task_stuck_timeout:
    'De geplande taak {{command}} is langer dan {{timeout}} vastgelopen en is geforceerd beëindigd',
  task_round_failed:
    'De geplande taak {{command}} is deze ronde mislukt, en de planning gaat door',
  task_lease_failed:
    'De geplande taak {{command}} kon de race niet in stand houden en probeert het zo opnieuw',
});
