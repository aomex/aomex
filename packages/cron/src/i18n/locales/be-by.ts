import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** be-BY */
export default I18n.satisfies(zh).define({
  eject: 'Экспартаваць спіс запланаваных задач',
  start: 'Пачніце запланаванае заданне',
  stop: 'Спыніць запланаваныя задачы',
  stats: 'Праверце стан выканання запланаваных задач',
  not_started: 'Запланаванае заданне не запушчана, порт: {{port}}',
  invalid_cron_time: 'Няправільны выраз cron запланаванага задання {{command}}: {{time}}',
  invalid_port:
    'Запланаваныя заданні выкарыстоўваюць няправільны службовы порт: {{port}} (дапушчальны дыяпазон: 1-65535)',
  invalid_stuck_timeout:
    'Няправільны тайм-аўт завісання запланаванага задання {{command}}: {{timeout}} (павінен быць большым за 0)',
  invalid_max_old_space_size:
    'Няправільны maxOldSpaceSize запланаванага задання {{command}}: {{size}} (павінен быць цэлым лікам большым за 0, у МіБ)',
  invalid_max_old_space_size_percentage:
    'Няправільны maxOldSpaceSize запланаванага задання {{command}}: {{size}} (працэнт павінен быць большым за 0 і не большым за 100, напрыклад 20%)',
  invalid_uv_threadpool_size:
    "Няправільны uvThreadpoolSize запланаванага задання {{command}}: {{size}} (павінен быць цэлым лікам ад 1 да 1024, або 'system')",
  invalid_v8_pool_size:
    "Няправільны v8PoolSize запланаванага задання {{command}}: {{size}} (павінен быць цэлым лікам ад 1 да 16, або 'system')",
  invalid_malloc_arena_max:
    "Няправільны mallocArenaMax запланаванага задання {{command}}: {{size}} (павінен быць цэлым лікам большым за 0, або 'system')",
  task_not_exited:
    'Запланаванае заданне {{command}} не завяршылася нармальна і было прымусова спынена',
  task_stuck_timeout:
    'Запланаванае заданне {{command}} завісла больш за {{timeout}} і было прымусова спынена',
  task_round_failed:
    'Запланаванае заданне {{command}} не выканалася ў гэтым раўндзе, планаванне працягваецца',
  task_lease_failed:
    'Запланаванае заданне {{command}} не падтрымала гонку, паўтор будзе крыху пазней',
});
