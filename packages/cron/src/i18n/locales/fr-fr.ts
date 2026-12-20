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
  invalid_max_old_space_size:
    'maxOldSpaceSize invalide pour la tâche planifiée {{command}} : {{size}} (doit être un entier supérieur à 0, en MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize invalide pour la tâche planifiée {{command}} : {{size}} (le pourcentage doit être supérieur à 0 et au plus égal à 100, par exemple 20%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize invalide pour la tâche planifiée {{command}} : {{size}} (doit être un entier de 1 à 1024 ou 'system')",
  invalid_v8_pool_size:
    "v8PoolSize invalide pour la tâche planifiée {{command}} : {{size}} (doit être un entier de 1 à 16 ou 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax invalide pour la tâche planifiée {{command}} : {{size}} (doit être un entier supérieur à 0 ou 'system')",
  task_not_exited:
    'La tâche planifiée {{command}} ne s’est pas terminée normalement et a été arrêtée de force',
  task_stuck_timeout:
    'La tâche planifiée {{command}} est restée bloquée plus de {{timeout}} et a été arrêtée de force',
  task_round_failed:
    'La tâche planifiée {{command}} a échoué pour ce tour, et la planification continue',
  task_lease_failed:
    'La tâche planifiée {{command}} n’a pas pu maintenir la course et réessaiera bientôt',
});
