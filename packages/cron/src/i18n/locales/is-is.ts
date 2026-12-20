import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** is-IS */
export default I18n.satisfies(zh).define({
  eject: 'Flytja út skipulagðan verkefnalista',
  start: 'Byrjaðu skipulagt verkefni',
  stop: 'Stöðva skipulögð verkefni',
  stats: 'Athugaðu framkvæmdarstöðu áætlaðra verkefna',
  not_started: 'Áætlað verkefni er ekki ræst, höfn: {{port}}',
  invalid_cron_time: 'Ógild cron tjáning fyrir áætlaða verkið {{command}}: {{time}}',
  invalid_port: 'Áætluðu verkin nota ógilda þjónustugátt: {{port}} (gilt svið: 1-65535)',
  invalid_stuck_timeout:
    'Ógildur tími fyrir fasta verkið {{command}}: {{timeout}} (verður að vera stærri en 0)',
  invalid_max_old_space_size:
    'Ógilt maxOldSpaceSize fyrir áætlaða verkið {{command}}: {{size}} (verður að vera heiltala stærri en 0, í MiB)',
  invalid_max_old_space_size_percentage:
    'Ógilt maxOldSpaceSize fyrir áætlaða verkið {{command}}: {{size}} (hlutfallið verður að vera stærra en 0 og ekki stærra en 100, til dæmis 20%)',
  invalid_uv_threadpool_size:
    "Ógilt uvThreadpoolSize fyrir áætlaða verkið {{command}}: {{size}} (verður að vera heiltala frá 1 til 1024 eða 'system')",
  invalid_v8_pool_size:
    "Ógilt v8PoolSize fyrir áætlaða verkið {{command}}: {{size}} (verður að vera heiltala frá 1 til 16 eða 'system')",
  invalid_malloc_arena_max:
    "Ógilt mallocArenaMax fyrir áætlaða verkið {{command}}: {{size}} (verður að vera heiltala stærri en 0 eða 'system')",
  task_not_exited:
    'Áætlaða verkið {{command}} lauk ekki eðlilega og var þvingað til stöðvunar',
  task_stuck_timeout:
    'Áætlaða verkið {{command}} festist lengur en {{timeout}} og var þvingað til stöðvunar',
  task_round_failed:
    'Áætlaða verkið {{command}} mistókst í þessari lotu og áætlanagerðin heldur áfram',
  task_lease_failed:
    'Áætlaða verkið {{command}} hélt ekki kapphlaupinu við og reynir aftur bráðum',
});
