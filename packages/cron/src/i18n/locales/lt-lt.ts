import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lt-LT */
export default I18n.satisfies(zh).define({
  eject: 'Eksportuokite suplanuotų užduočių sąrašą',
  start: 'Pradėkite suplanuotą užduotį',
  stop: 'Sustabdykite suplanuotas užduotis',
  stats: 'Patikrinkite suplanuotų užduočių vykdymo būseną',
  not_started: 'Suplanuota užduotis nepradėta, prievadas: {{port}}',
  invalid_cron_time:
    'Suplanuotos užduoties {{command}} cron išraiška netinkama: {{time}}',
  invalid_port:
    'Suplanuotos užduotys naudoja netinkamą paslaugos prievadą: {{port}} (galiojantis diapazonas: 1-65535)',
  invalid_stuck_timeout:
    'Suplanuotos užduoties {{command}} užstrigimo laiko limitas netinkamas: {{timeout}} (turi būti didesnis už 0)',
  invalid_max_old_space_size:
    'Suplanuotos užduoties {{command}} maxOldSpaceSize netinkamas: {{size}} (turi būti sveikasis skaičius, didesnis už 0, MiB)',
  invalid_max_old_space_size_percentage:
    'Suplanuotos užduoties {{command}} maxOldSpaceSize netinkamas: {{size}} (procentas turi būti didesnis už 0 ir ne didesnis už 100, pavyzdžiui 20%)',
  invalid_uv_threadpool_size:
    "Suplanuotos užduoties {{command}} uvThreadpoolSize netinkamas: {{size}} (turi būti sveikasis skaičius nuo 1 iki 1024 arba 'system')",
  invalid_v8_pool_size:
    "Suplanuotos užduoties {{command}} v8PoolSize netinkamas: {{size}} (turi būti sveikasis skaičius nuo 1 iki 16 arba 'system')",
  invalid_malloc_arena_max:
    "Suplanuotos užduoties {{command}} mallocArenaMax netinkamas: {{size}} (turi būti sveikasis skaičius, didesnis už 0 arba 'system')",
  task_not_exited:
    'Suplanuota užduotis {{command}} neužsidarė normaliai ir buvo priverstinai nutraukta',
  task_stuck_timeout:
    'Suplanuota užduotis {{command}} užstrigo ilgiau nei {{timeout}} ir buvo priverstinai nutraukta',
  task_round_failed:
    'Suplanuota užduotis {{command}} šiame rate nepavyko, planavimas tęsiasi',
  task_lease_failed:
    'Suplanuota užduotis {{command}} nepalaikė varžybų ir netrukus bandys dar kartą',
});
