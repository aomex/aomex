import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nb-NO */
export default I18n.satisfies(zh).define({
  eject: 'Eksporter liste over planlagte oppgaver',
  start: 'Start en planlagt oppgave',
  stop: 'Stopp planlagte oppgaver',
  stats: 'Sjekk utførelsesstatusen til planlagte oppgaver',
  not_started: 'Den planlagte oppgaven er ikke startet, port: {{port}}',
  invalid_cron_time:
    'Ugyldig cron-uttrykk for den planlagte oppgaven {{command}}: {{time}}',
  invalid_port:
    'De planlagte oppgavene bruker en ugyldig tjenesteport: {{port}} (gyldig område: 1-65535)',
  invalid_stuck_timeout:
    'Ugyldig tidsfrist for fastkjøring av den planlagte oppgaven {{command}}: {{timeout}} (må være større enn 0)',
  task_not_exited:
    'Den planlagte oppgaven {{command}} ble ikke avsluttet normalt og ble tvangsavsluttet',
  task_stuck_timeout:
    'Den planlagte oppgaven {{command}} satt fast i mer enn {{timeout}} og ble tvangsavsluttet',
  task_round_failed:
    'Den planlagte oppgaven {{command}} mislyktes i denne runden, og planleggingen fortsetter',
  task_lease_failed:
    'Den planlagte oppgaven {{command}} klarte ikke å opprettholde kappløpet og prøver igjen snart',
});
