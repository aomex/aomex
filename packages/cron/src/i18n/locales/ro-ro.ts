import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ro-RO */
export default I18n.satisfies(zh).define({
  eject: 'Exportați lista de activități programate',
  start: 'Începeți o sarcină programată',
  stop: 'Opriți sarcinile programate',
  stats: 'Verificați starea de execuție a sarcinilor programate',
  not_started: 'Sarcina programată nu este pornită, port: {{port}}',
  invalid_cron_time:
    'Expresie cron nevalidă pentru sarcina programată {{command}}: {{time}}',
  invalid_port:
    'Sarcinile programate folosesc un port de serviciu nevalid: {{port}} (interval valid: 1-65535)',
  invalid_stuck_timeout:
    'Limită de blocare nevalidă pentru sarcina programată {{command}}: {{timeout}} (trebuie să fie mai mare decât 0)',
  invalid_max_old_space_size:
    'maxOldSpaceSize nevalid pentru sarcina programată {{command}}: {{size}} (trebuie să fie un întreg mai mare decât 0, în MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize nevalid pentru sarcina programată {{command}}: {{size}} (procentul trebuie să fie mai mare decât 0 și cel mult 100, de exemplu 20%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize nevalid pentru sarcina programată {{command}}: {{size}} (trebuie să fie un întreg de la 1 la 1024 sau 'system')",
  invalid_v8_pool_size:
    "v8PoolSize nevalid pentru sarcina programată {{command}}: {{size}} (trebuie să fie un întreg de la 1 la 16 sau 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax nevalid pentru sarcina programată {{command}}: {{size}} (trebuie să fie un întreg mai mare decât 0 sau 'system')",
  task_not_exited:
    'Sarcina programată {{command}} nu s-a încheiat normal și a fost oprită forțat',
  task_stuck_timeout:
    'Sarcina programată {{command}} a rămas blocată mai mult de {{timeout}} și a fost oprită forțat',
  task_round_failed:
    'Sarcina programată {{command}} a eșuat în această rundă, iar planificarea continuă',
  task_lease_failed:
    'Sarcina programată {{command}} nu a menținut cursa și va reîncerca în curând',
});
