import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** it-IT */
export default I18n.satisfies(zh).define({
  eject: "Esporta l'elenco delle attività pianificate",
  start: "Avvia un'attività pianificata",
  stop: 'Interrompi le attività pianificate',
  stats: 'Controlla lo stato di esecuzione delle attività pianificate',
  not_started: "L'attività pianificata non è stata avviata, porta: {{port}}",
  invalid_cron_time:
    'Espressione cron non valida per l’attività pianificata {{command}}: {{time}}',
  invalid_port:
    'Le attività pianificate usano una porta di servizio non valida: {{port}} (intervallo valido: 1-65535)',
  invalid_stuck_timeout:
    'Timeout di blocco non valido per l’attività pianificata {{command}}: {{timeout}} (deve essere maggiore di 0)',
  task_not_exited:
    'L’attività pianificata {{command}} non è terminata normalmente ed è stata forzata',
  task_stuck_timeout:
    'L’attività pianificata {{command}} è rimasta bloccata per più di {{timeout}} ed è stata forzata',
  task_round_failed:
    'L’attività pianificata {{command}} non è riuscita in questo giro e la pianificazione continua',
  task_lease_failed:
    'L’attività pianificata {{command}} non ha mantenuto la gara e riproverà a breve',
});
