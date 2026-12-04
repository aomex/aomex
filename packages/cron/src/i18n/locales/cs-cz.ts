import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** cs-CZ */
export default I18n.satisfies(zh).define({
  eject: 'Export seznamu naplánovaných úkolů',
  start: 'Spusťte naplánovanou úlohu',
  stop: 'Zastavte naplánované úlohy',
  stats: 'Zkontrolujte stav provádění naplánovaných úloh',
  not_started: 'Naplánovaná úloha není spuštěna, port: {{port}}',
  invalid_cron_time: 'Neplatný cron výraz naplánované úlohy {{command}}: {{time}}',
  invalid_port:
    'Naplánované úlohy používají neplatný port služby: {{port}} (platný rozsah: 1-65535)',
  invalid_stuck_timeout:
    'Neplatný časový limit zaseknutí naplánované úlohy {{command}}: {{timeout}} (musí být větší než 0)',
  task_not_exited:
    'Naplánovaná úloha {{command}} neskončila normálně a byla vynuceně ukončena',
  task_stuck_timeout:
    'Naplánovaná úloha {{command}} se zasekla na déle než {{timeout}} a byla vynuceně ukončena',
  task_round_failed:
    'Naplánovaná úloha {{command}} v tomto kole selhala, plánování pokračuje',
  task_lease_failed:
    'Naplánovaná úloha {{command}} neudržela závod a za chvíli to zkusí znovu',
});
