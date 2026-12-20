import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bg-BG */
export default I18n.satisfies(zh).define({
  eject: 'Експортирайте списък с планирани задачи',
  start: 'Стартирайте планирана задача',
  stop: 'Спрете планираните задачи',
  stats: 'Проверете състоянието на изпълнение на планираните задачи',
  not_started: 'Планираната задача не е стартирана, порт: {{port}}',
  invalid_cron_time: 'Невалиден cron израз на планираната задача {{command}}: {{time}}',
  invalid_port:
    'Планираните задачи използват невалиден порт на услугата: {{port}} (валиден диапазон: 1-65535)',
  invalid_stuck_timeout:
    'Невалиден таймаут при засядане на планираната задача {{command}}: {{timeout}} (трябва да е по-голям от 0)',
  invalid_max_old_space_size:
    'Невалиден maxOldSpaceSize на планираната задача {{command}}: {{size}} (трябва да е цяло число по-голямо от 0, в MiB)',
  invalid_max_old_space_size_percentage:
    'Невалиден maxOldSpaceSize на планираната задача {{command}}: {{size}} (процентът трябва да е по-голям от 0 и не по-голям от 100, например 20%)',
  invalid_uv_threadpool_size:
    "Невалиден uvThreadpoolSize на планираната задача {{command}}: {{size}} (трябва да е цяло число от 1 до 1024, или 'system')",
  invalid_v8_pool_size:
    "Невалиден v8PoolSize на планираната задача {{command}}: {{size}} (трябва да е цяло число от 1 до 16, или 'system')",
  invalid_malloc_arena_max:
    "Невалиден mallocArenaMax на планираната задача {{command}}: {{size}} (трябва да е цяло число по-голямо от 0, или 'system')",
  task_not_exited:
    'Планираната задача {{command}} не приключи нормално и беше принудително спряна',
  task_stuck_timeout:
    'Планираната задача {{command}} заседна за повече от {{timeout}} и беше принудително спряна',
  task_round_failed:
    'Планираната задача {{command}} се провали в този кръг, планирането продължава',
  task_lease_failed:
    'Планираната задача {{command}} не успя да поддържа надпреварата и ще опита отново след малко',
});
