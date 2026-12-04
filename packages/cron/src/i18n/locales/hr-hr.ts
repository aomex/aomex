import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hr-HR */
export default I18n.satisfies(zh).define({
  eject: 'Izvoz popisa planiranih zadataka',
  start: 'Započnite planirani zadatak',
  stop: 'Zaustavite planirane zadatke',
  stats: 'Provjerite status izvršenja planiranih zadataka',
  not_started: 'Planirani zadatak nije pokrenut, port: {{port}}',
  invalid_cron_time: 'Nevažeći cron izraz zakazanog zadatka {{command}}: {{time}}',
  invalid_port:
    'Zakazani zadaci koriste nevažeći port usluge: {{port}} (važeći raspon: 1-65535)',
  invalid_stuck_timeout:
    'Nevaljano vremensko ograničenje zaglavljivanja zakazanog zadatka {{command}}: {{timeout}} (mora biti veće od 0)',
  task_not_exited:
    'Zakazani zadatak {{command}} nije normalno završio pa je prisilno prekinut',
  task_stuck_timeout:
    'Zakazani zadatak {{command}} se zaglavio dulje od {{timeout}} i prisilno je prekinut',
  task_round_failed:
    'Zakazani zadatak {{command}} nije uspio u ovom krugu, raspoređivanje se nastavlja',
  task_lease_failed:
    'Zakazani zadatak {{command}} nije održao utrku i uskoro će pokušati ponovno',
});
