import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-PT */
export default I18n.satisfies(zh).define({
  eject: 'Exportar lista de tarefas agendadas',
  start: 'Iniciar uma tarefa agendada',
  stop: 'Interromper tarefas agendadas',
  stats: 'Verifique o status de execução das tarefas agendadas',
  not_started: 'A tarefa agendada não foi iniciada, porta: {{port}}',
  invalid_cron_time: 'Expressão cron inválida da tarefa agendada {{command}}: {{time}}',
  invalid_port:
    'As tarefas agendadas estão a usar uma porta de serviço inválida: {{port}} (intervalo válido: 1-65535)',
  invalid_stuck_timeout:
    'Tempo limite de bloqueio inválido da tarefa agendada {{command}}: {{timeout}} (tem de ser superior a 0)',
  invalid_max_old_space_size:
    'maxOldSpaceSize inválido da tarefa agendada {{command}}: {{size}} (tem de ser um inteiro superior a 0, em MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize inválido da tarefa agendada {{command}}: {{size}} (a percentagem tem de ser superior a 0 e no máximo 100, por exemplo 20%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize inválido da tarefa agendada {{command}}: {{size}} (tem de ser um inteiro de 1 a 1024 ou 'system')",
  invalid_v8_pool_size:
    "v8PoolSize inválido da tarefa agendada {{command}}: {{size}} (tem de ser um inteiro de 1 a 16 ou 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax inválido da tarefa agendada {{command}}: {{size}} (tem de ser um inteiro superior a 0 ou 'system')",
  task_not_exited:
    'A tarefa agendada {{command}} não terminou normalmente e foi forçada a terminar',
  task_stuck_timeout:
    'A tarefa agendada {{command}} ficou presa por mais de {{timeout}} e foi forçada a terminar',
  task_round_failed:
    'A tarefa agendada {{command}} falhou nesta ronda, e o agendamento continua',
  task_lease_failed:
    'A tarefa agendada {{command}} não manteve a corrida e tentará de novo em breve',
});
