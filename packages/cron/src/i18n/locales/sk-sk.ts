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
  task_not_exited:
    'Naplánovaná úloha {{command}} neskončila normálne a bola vynútene ukončená',
  task_stuck_timeout:
    'Naplánovaná úloha {{command}} sa zasekla na dlhšie ako {{timeout}} a bola vynútene ukončená',
  task_round_failed:
    'Naplánovaná úloha {{command}} v tomto kole zlyhala, plánovanie pokračuje',
  task_lease_failed:
    'Naplánovaná úloha {{command}} neudržala preteky a čoskoro to skúsi znova',
});
