import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uk-UA */
export default I18n.satisfies(zh).define({
  eject: 'Експорт списку запланованих завдань',
  start: 'Розпочати заплановане завдання',
  stop: 'Зупиніть заплановані завдання',
  stats: 'Перевірте стан виконання запланованих завдань',
  not_started: 'Заплановане завдання не запущено, порт: {{port}}',
  invalid_cron_time: 'Недійсний вираз cron запланованого завдання {{command}}: {{time}}',
  invalid_port:
    'Заплановані завдання використовують недійсний порт служби: {{port}} (дійсний діапазон: 1-65535)',
  invalid_stuck_timeout:
    'Недійсний тайм-аут зависання запланованого завдання {{command}}: {{timeout}} (має бути більше 0)',
  invalid_max_old_space_size:
    'Недійсний maxOldSpaceSize запланованого завдання {{command}}: {{size}} (має бути цілим числом більше 0, у МіБ)',
  invalid_max_old_space_size_percentage:
    'Недійсний maxOldSpaceSize запланованого завдання {{command}}: {{size}} (відсоток має бути більше 0 і не більше 100, наприклад 20%)',
  invalid_uv_threadpool_size:
    "Недійсний uvThreadpoolSize запланованого завдання {{command}}: {{size}} (має бути цілим числом від 1 до 1024, або 'system')",
  invalid_v8_pool_size:
    "Недійсний v8PoolSize запланованого завдання {{command}}: {{size}} (має бути цілим числом від 1 до 16, або 'system')",
  invalid_malloc_arena_max:
    "Недійсний mallocArenaMax запланованого завдання {{command}}: {{size}} (має бути цілим числом більше 0, або 'system')",
  task_not_exited:
    'Заплановане завдання {{command}} не завершилося нормально і було примусово зупинено',
  task_stuck_timeout:
    'Заплановане завдання {{command}} зависло довше ніж на {{timeout}} і було примусово зупинено',
  task_round_failed:
    'Заплановане завдання {{command}} не виконалося в цьому раунді, планування триває',
  task_lease_failed:
    'Заплановане завдання {{command}} не підтримало гонку і невдовзі спробує знову',
});
