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
  task_not_exited:
    'A tarefa programada {{command}} non saíu correctamente e forouse a súa finalización',
  task_stuck_timeout:
    'A tarefa programada {{command}} ficou bloqueada máis de {{timeout}} e forouse a súa finalización',
  task_round_failed:
    'A tarefa programada {{command}} fallou nesta rolda, e a planificación continúa',
  task_lease_failed:
    'A tarefa programada {{command}} non puido manter a carreira e volverao intentar axiña',
});
