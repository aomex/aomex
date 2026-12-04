import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** es-ES */
export default I18n.satisfies(zh).define({
  eject: 'Exportar lista de tareas programadas',
  start: 'Iniciar una tarea programada',
  stop: 'Detener tareas programadas',
  stats: 'Verificar el estado de ejecución de las tareas programadas',
  not_started: 'La tarea programada no se inicia, puerto: {{port}}',
  invalid_cron_time:
    'Expresión cron no válida de la tarea programada {{command}}: {{time}}',
  invalid_port:
    'Las tareas programadas usan un puerto de servicio no válido: {{port}} (rango válido: 1-65535)',
  invalid_stuck_timeout:
    'Tiempo de espera por atasco no válido de la tarea programada {{command}}: {{timeout}} (debe ser mayor que 0)',
  task_not_exited:
    'La tarea programada {{command}} no salió correctamente y se forzó su finalización',
  task_stuck_timeout:
    'La tarea programada {{command}} estuvo atascada más de {{timeout}} y se forzó su finalización',
  task_round_failed:
    'La tarea programada {{command}} falló en esta ronda y la programación continúa',
  task_lease_failed:
    'La tarea programada {{command}} no pudo mantener la carrera y lo reintentará en breve',
});
