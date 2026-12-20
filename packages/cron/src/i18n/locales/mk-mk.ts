import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mk-MK */
export default I18n.satisfies(zh).define({
  eject: 'Извезете список со закажани задачи',
  start: 'Започнете со закажана задача',
  stop: 'Престанете со закажаните задачи',
  stats: 'Проверете го статусот на извршување на закажаните задачи',
  not_started: 'Закажаната задача не е започната, порта: {{port}}',
  invalid_cron_time: 'Неважечки cron израз на закажаната задача {{command}}: {{time}}',
  invalid_port:
    'Закажаните задачи користат неважечка порта на услугата: {{port}} (важечки опсег: 1-65535)',
  invalid_stuck_timeout:
    'Неважечко временско ограничување за заглавување на закажаната задача {{command}}: {{timeout}} (мора да биде поголемо од 0)',
  invalid_max_old_space_size:
    'Неважечки maxOldSpaceSize на закажаната задача {{command}}: {{size}} (мора да биде цел број поголем од 0, во MiB)',
  invalid_max_old_space_size_percentage:
    'Неважечки maxOldSpaceSize на закажаната задача {{command}}: {{size}} (процентот мора да биде поголем од 0 и не поголем од 100, на пример 20%)',
  invalid_uv_threadpool_size:
    "Неважечки uvThreadpoolSize на закажаната задача {{command}}: {{size}} (мора да биде цел број од 1 до 1024, или 'system')",
  invalid_v8_pool_size:
    "Неважечки v8PoolSize на закажаната задача {{command}}: {{size}} (мора да биде цел број од 1 до 16, или 'system')",
  invalid_malloc_arena_max:
    "Неважечки mallocArenaMax на закажаната задача {{command}}: {{size}} (мора да биде цел број поголем од 0, или 'system')",
  task_not_exited:
    'Закажаната задача {{command}} не заврши нормално и беше принудно прекината',
  task_stuck_timeout:
    'Закажаната задача {{command}} се заглави подолго од {{timeout}} и беше принудно прекината',
  task_round_failed:
    'Закажаната задача {{command}} не успеа во оваа рунда, а распоредувањето продолжува',
  task_lease_failed:
    'Закажаната задача {{command}} не ја одржа трката и наскоро ќе проба повторно',
});
