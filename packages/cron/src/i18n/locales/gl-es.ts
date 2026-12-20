import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** gl-ES */
export default I18n.satisfies(zh).define({
  eject: 'Exportar a lista de tarefas programadas',
  start: 'Iniciar unha tarefa programada',
  stop: 'Deter as tarefas programadas',
  stats: 'Comproba o estado de execución das tarefas programadas',
  not_started: 'Non se inicia a tarefa programada, porto: {{port}}',
  invalid_cron_time:
    'Expresión cron non válida da tarefa programada {{command}}: {{time}}',
  invalid_port:
    'As tarefas programadas usan un porto de servizo non válido: {{port}} (rango válido: 1-65535)',
  invalid_stuck_timeout:
    'Tempo de bloqueo non válido da tarefa programada {{command}}: {{timeout}} (debe ser maior que 0)',
  invalid_max_old_space_size:
    'maxOldSpaceSize non válido da tarefa programada {{command}}: {{size}} (debe ser un enteiro maior que 0, en MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize non válido da tarefa programada {{command}}: {{size}} (a porcentaxe debe ser maior que 0 e non superior a 100, por exemplo 20%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize non válido da tarefa programada {{command}}: {{size}} (debe ser un enteiro de 1 a 1024 ou 'system')",
  invalid_v8_pool_size:
    "v8PoolSize non válido da tarefa programada {{command}}: {{size}} (debe ser un enteiro de 1 a 16 ou 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax non válido da tarefa programada {{command}}: {{size}} (debe ser un enteiro maior que 0 ou 'system')",
  task_not_exited:
    'A tarefa programada {{command}} non saíu correctamente e forouse a súa finalización',
  task_stuck_timeout:
    'A tarefa programada {{command}} ficou bloqueada máis de {{timeout}} e forouse a súa finalización',
  task_round_failed:
    'A tarefa programada {{command}} fallou nesta rolda, e a planificación continúa',
  task_lease_failed:
    'A tarefa programada {{command}} non puido manter a carreira e volverao intentar axiña',
});
