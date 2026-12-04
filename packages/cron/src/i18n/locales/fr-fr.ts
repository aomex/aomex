import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fr-FR */
export default I18n.satisfies(zh).define({
  eject: 'Exporter la liste des tâches planifiées',
  start: 'Démarrer une tâche planifiée',
  stop: 'Arrêter les tâches planifiées',
  stats: "Vérifier l'état d'exécution des tâches planifiées",
  not_started: "La tâche planifiée n'est pas démarrée, port : {{port}}",
  invalid_cron_time:
    'Expression cron invalide pour la tâche planifiée {{command}} : {{time}}',
  invalid_port:
    'Les tâches planifiées utilisent un port de service invalide : {{port}} (plage valide : 1-65535)',
  invalid_stuck_timeout:
    'Délai de blocage invalide pour la tâche planifiée {{command}} : {{timeout}} (doit être supérieur à 0)',
  task_not_exited:
    'La tâche planifiée {{command}} ne s’est pas terminée normalement et a été arrêtée de force',
  task_stuck_timeout:
    'La tâche planifiée {{command}} est restée bloquée plus de {{timeout}} et a été arrêtée de force',
  task_round_failed:
    'La tâche planifiée {{command}} a échoué pour ce tour, et la planification continue',
  task_lease_failed:
    'La tâche planifiée {{command}} n’a pas pu maintenir la course et réessaiera bientôt',
});
