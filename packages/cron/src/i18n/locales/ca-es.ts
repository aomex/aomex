import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ca-ES */
export default I18n.satisfies(zh).define({
  eject: 'Exporta la llista de tasques programades',
  start: 'Inicieu una tasca programada',
  stop: 'Atura les tasques programades',
  stats: "Comproveu l'estat d'execució de les tasques programades",
  not_started: "La tasca programada no s'ha iniciat, port: {{port}}",
  invalid_cron_time:
    'Expressió cron no vàlida de la tasca programada {{command}}: {{time}}',
  invalid_port:
    'Les tasques programades fan servir un port de servei no vàlid: {{port}} (interval vàlid: 1-65535)',
  invalid_stuck_timeout:
    'Temps d’espera per encallament no vàlid de la tasca programada {{command}}: {{timeout}} (ha de ser més gran que 0)',
  task_not_exited:
    'La tasca programada {{command}} no ha sortit correctament i s’ha forçat la terminació',
  task_stuck_timeout:
    'La tasca programada {{command}} s’ha encallat més de {{timeout}} i s’ha forçat la terminació',
  task_round_failed:
    'La tasca programada {{command}} ha fallat en aquesta ronda i la planificació continua',
  task_lease_failed:
    'La tasca programada {{command}} no ha pogut mantenir la cursa i ho tornarà a provar aviat',
});
