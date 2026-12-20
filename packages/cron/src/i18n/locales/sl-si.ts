import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sl-SI */
export default I18n.satisfies(zh).define({
  eject: 'Izvoz načrtovanega seznama opravil',
  start: 'Začnite načrtovano opravilo',
  stop: 'Ustavite načrtovana opravila',
  stats: 'Preverite stanje izvajanja načrtovanih opravil',
  not_started: 'Načrtovano opravilo ni zagnano, vrata: {{port}}',
  invalid_cron_time: 'Neveljaven cron izraz načrtovanega opravila {{command}}: {{time}}',
  invalid_port:
    'Načrtovana opravila uporabljajo neveljavna vrata storitve: {{port}} (veljavno območje: 1-65535)',
  invalid_stuck_timeout:
    'Neveljavna časovna omejitev zatikanja načrtovanega opravila {{command}}: {{timeout}} (mora biti večja od 0)',
  invalid_max_old_space_size:
    'Neveljaven maxOldSpaceSize načrtovanega opravila {{command}}: {{size}} (mora biti celo število večje od 0, v MiB)',
  invalid_max_old_space_size_percentage:
    'Neveljaven maxOldSpaceSize načrtovanega opravila {{command}}: {{size}} (odstotek mora biti večji od 0 in največ 100, na primer 20%)',
  invalid_uv_threadpool_size:
    "Neveljaven uvThreadpoolSize načrtovanega opravila {{command}}: {{size}} (mora biti celo število od 1 do 1024 ali 'system')",
  invalid_v8_pool_size:
    "Neveljaven v8PoolSize načrtovanega opravila {{command}}: {{size}} (mora biti celo število od 1 do 16 ali 'system')",
  invalid_malloc_arena_max:
    "Neveljaven mallocArenaMax načrtovanega opravila {{command}}: {{size}} (mora biti celo število večje od 0 ali 'system')",
  task_not_exited:
    'Načrtovano opravilo {{command}} se ni normalno končalo in je bilo prisilno prekinjeno',
  task_stuck_timeout:
    'Načrtovano opravilo {{command}} se je zataknilo za več kot {{timeout}} in je bilo prisilno prekinjeno',
  task_round_failed:
    'Načrtovano opravilo {{command}} v tem krogu ni uspelo, razporejanje se nadaljuje',
  task_lease_failed:
    'Načrtovano opravilo {{command}} ni ohranilo tekme in bo kmalu poskusilo znova',
});
