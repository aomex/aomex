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
  invalid_max_old_space_size:
    'Nevaljan maxOldSpaceSize zakazanog zadatka {{command}}: {{size}} (mora biti cijeli broj veći od 0, u MiB)',
  invalid_max_old_space_size_percentage:
    'Nevaljan maxOldSpaceSize zakazanog zadatka {{command}}: {{size}} (postotak mora biti veći od 0 i najviše 100, na primjer 20%)',
  invalid_uv_threadpool_size:
    "Nevaljan uvThreadpoolSize zakazanog zadatka {{command}}: {{size}} (mora biti cijeli broj od 1 do 1024 ili 'system')",
  invalid_v8_pool_size:
    "Nevaljan v8PoolSize zakazanog zadatka {{command}}: {{size}} (mora biti cijeli broj od 1 do 16 ili 'system')",
  invalid_malloc_arena_max:
    "Nevaljan mallocArenaMax zakazanog zadatka {{command}}: {{size}} (mora biti cijeli broj veći od 0 ili 'system')",
  task_not_exited:
    'Zakazani zadatak {{command}} nije normalno završio pa je prisilno prekinut',
  task_stuck_timeout:
    'Zakazani zadatak {{command}} se zaglavio dulje od {{timeout}} i prisilno je prekinut',
  task_round_failed:
    'Zakazani zadatak {{command}} nije uspio u ovom krugu, raspoređivanje se nastavlja',
  task_lease_failed:
    'Zakazani zadatak {{command}} nije održao utrku i uskoro će pokušati ponovno',
});
