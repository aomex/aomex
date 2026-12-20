import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ru-RU */
export default I18n.satisfies(zh).define({
  eject: 'Экспортировать список запланированных задач',
  start: 'Запустить запланированное задание',
  stop: 'Остановить запланированные задачи',
  stats: 'Проверка статуса выполнения запланированных задач',
  not_started: 'Запланированное задание не запущено, порт: {{port}}',
  invalid_cron_time:
    'Недопустимое выражение cron запланированной задачи {{command}}: {{time}}',
  invalid_port:
    'Запланированные задачи используют недопустимый порт службы: {{port}} (допустимый диапазон: 1-65535)',
  invalid_stuck_timeout:
    'Недопустимый тайм-аут зависания запланированной задачи {{command}}: {{timeout}} (должно быть больше 0)',
  invalid_max_old_space_size:
    'Недопустимый maxOldSpaceSize запланированной задачи {{command}}: {{size}} (должно быть целым числом больше 0, в МиБ)',
  invalid_max_old_space_size_percentage:
    'Недопустимый maxOldSpaceSize запланированной задачи {{command}}: {{size}} (процент должен быть больше 0 и не больше 100, например 20%)',
  invalid_uv_threadpool_size:
    "Недопустимый uvThreadpoolSize запланированной задачи {{command}}: {{size}} (должно быть целым числом от 1 до 1024, или 'system')",
  invalid_v8_pool_size:
    "Недопустимый v8PoolSize запланированной задачи {{command}}: {{size}} (должно быть целым числом от 1 до 16, или 'system')",
  invalid_malloc_arena_max:
    "Недопустимый mallocArenaMax запланированной задачи {{command}}: {{size}} (должно быть целым числом больше 0, или 'system')",
  task_not_exited:
    'Запланированная задача {{command}} не завершилась нормально и была принудительно остановлена',
  task_stuck_timeout:
    'Запланированная задача {{command}} зависла дольше чем на {{timeout}} и была принудительно остановлена',
  task_round_failed:
    'Запланированная задача {{command}} не выполнилась в этом раунде, планирование продолжается',
  task_lease_failed:
    'Запланированная задача {{command}} не поддержала гонку и скоро повторит попытку',
});
