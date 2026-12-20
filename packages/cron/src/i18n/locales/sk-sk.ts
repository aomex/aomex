import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sk-SK */
export default I18n.satisfies(zh).define({
  eject: 'Exportovať zoznam naplánovaných úloh',
  start: 'Spustite naplánovanú úlohu',
  stop: 'Zastavte naplánované úlohy',
  stats: 'Skontrolujte stav vykonávania naplánovaných úloh',
  not_started: 'Naplánovaná úloha nie je spustená, port: {{port}}',
  invalid_cron_time: 'Neplatný výraz cron naplánovanej úlohy {{command}}: {{time}}',
  invalid_port:
    'Naplánované úlohy používajú neplatný port služby: {{port}} (platný rozsah: 1-65535)',
  invalid_stuck_timeout:
    'Neplatný časový limit zaseknutia naplánovanej úlohy {{command}}: {{timeout}} (musí byť väčší ako 0)',
  invalid_max_old_space_size:
    'Neplatný maxOldSpaceSize naplánovanej úlohy {{command}}: {{size}} (musí byť celé číslo väčšie ako 0, v MiB)',
  invalid_max_old_space_size_percentage:
    'Neplatný maxOldSpaceSize naplánovanej úlohy {{command}}: {{size}} (percento musí byť väčšie ako 0 a najviac 100, napríklad 20%)',
  invalid_uv_threadpool_size:
    "Neplatný uvThreadpoolSize naplánovanej úlohy {{command}}: {{size}} (musí byť celé číslo od 1 do 1024 alebo 'system')",
  invalid_v8_pool_size:
    "Neplatný v8PoolSize naplánovanej úlohy {{command}}: {{size}} (musí byť celé číslo od 1 do 16 alebo 'system')",
  invalid_malloc_arena_max:
    "Neplatný mallocArenaMax naplánovanej úlohy {{command}}: {{size}} (musí byť celé číslo väčšie ako 0 alebo 'system')",
  task_not_exited:
    'Naplánovaná úloha {{command}} neskončila normálne a bola vynútene ukončená',
  task_stuck_timeout:
    'Naplánovaná úloha {{command}} sa zasekla na dlhšie ako {{timeout}} a bola vynútene ukončená',
  task_round_failed:
    'Naplánovaná úloha {{command}} v tomto kole zlyhala, plánovanie pokračuje',
  task_lease_failed:
    'Naplánovaná úloha {{command}} neudržala preteky a čoskoro to skúsi znova',
});
