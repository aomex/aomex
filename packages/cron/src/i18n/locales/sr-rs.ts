import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sr-RS */
export default I18n.satisfies(zh).define({
  eject: 'Извезите листу заказаних задатака',
  start: 'Започните заказани задатак',
  stop: 'Зауставите заказане задатке',
  stats: 'Проверите статус извршења заказаних задатака',
  not_started: 'Планирани задатак није покренут, порт: {{port}}',
  invalid_cron_time: 'Неважећи cron израз заказаног задатка {{command}}: {{time}}',
  invalid_port:
    'Заказани задаци користе неважећи порт услуге: {{port}} (важећи опсег: 1-65535)',
  invalid_stuck_timeout:
    'Неважеће временско ограничење заглављивања заказаног задатка {{command}}: {{timeout}} (мора бити веће од 0)',
  invalid_max_old_space_size:
    'Неважећи maxOldSpaceSize заказаног задатка {{command}}: {{size}} (мора бити цео број већи од 0, у MiB)',
  invalid_max_old_space_size_percentage:
    'Неважећи maxOldSpaceSize заказаног задатка {{command}}: {{size}} (проценат мора бити већи од 0 и највише 100, на пример 20%)',
  invalid_uv_threadpool_size:
    "Неважећи uvThreadpoolSize заказаног задатка {{command}}: {{size}} (мора бити цео број од 1 до 1024, или 'system')",
  invalid_v8_pool_size:
    "Неважећи v8PoolSize заказаног задатка {{command}}: {{size}} (мора бити цео број од 1 до 16, или 'system')",
  invalid_malloc_arena_max:
    "Неважећи mallocArenaMax заказаног задатка {{command}}: {{size}} (мора бити цео број већи од 0, или 'system')",
  task_not_exited:
    'Заказани задатак {{command}} није нормално завршен и принудно је прекинут',
  task_stuck_timeout:
    'Заказани задатак {{command}} се заглавио дуже од {{timeout}} и принудно је прекинут',
  task_round_failed:
    'Заказани задатак {{command}} није успео у овој рунди, а распоређивање се наставља',
  task_lease_failed:
    'Заказани задатак {{command}} није одржао трку и ускоро ће покушати поново',
});
