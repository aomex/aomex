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
  invalid_max_old_space_size:
    'Ugyldig maxOldSpaceSize for den planlagte oppgaven {{command}}: {{size}} (må være et heltall større enn 0, i MiB)',
  invalid_max_old_space_size_percentage:
    'Ugyldig maxOldSpaceSize for den planlagte oppgaven {{command}}: {{size}} (prosenten må være større enn 0 og høyst 100, for eksempel 20%)',
  invalid_uv_threadpool_size:
    "Ugyldig uvThreadpoolSize for den planlagte oppgaven {{command}}: {{size}} (må være et heltall fra 1 til 1024 eller 'system')",
  invalid_v8_pool_size:
    "Ugyldig v8PoolSize for den planlagte oppgaven {{command}}: {{size}} (må være et heltall fra 1 til 16 eller 'system')",
  invalid_malloc_arena_max:
    "Ugyldig mallocArenaMax for den planlagte oppgaven {{command}}: {{size}} (må være et heltall større enn 0 eller 'system')",
  task_not_exited:
    'Den planlagte oppgaven {{command}} ble ikke avsluttet normalt og ble tvangsavsluttet',
  task_stuck_timeout:
    'Den planlagte oppgaven {{command}} satt fast i mer enn {{timeout}} og ble tvangsavsluttet',
  task_round_failed:
    'Den planlagte oppgaven {{command}} mislyktes i denne runden, og planleggingen fortsetter',
  task_lease_failed:
    'Den planlagte oppgaven {{command}} klarte ikke å opprettholde kappløpet og prøver igjen snart',
});
