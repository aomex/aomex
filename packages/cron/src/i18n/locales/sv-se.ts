import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sv-SE */
export default I18n.satisfies(zh).define({
  eject: 'Exportera schemalagd uppgiftslista',
  start: 'Starta en schemalagd uppgift',
  stop: 'Stoppa schemalagda uppgifter',
  stats: 'Kontrollera exekveringsstatusen för schemalagda uppgifter',
  not_started: 'Den schemalagda uppgiften startas inte, port: {{port}}',
  invalid_cron_time:
    'Ogiltigt cron-uttryck för det schemalagda uppdraget {{command}}: {{time}}',
  invalid_port:
    'De schemalagda uppdragen använder en ogiltig tjänsteport: {{port}} (giltigt intervall: 1-65535)',
  invalid_stuck_timeout:
    'Ogiltig tidsgräns för det fastnade uppdraget {{command}}: {{timeout}} (måste vara större än 0)',
  task_not_exited:
    'Det schemalagda uppdraget {{command}} avslutades inte normalt och tvingades avslutas',
  task_stuck_timeout:
    'Det schemalagda uppdraget {{command}} fastnade längre än {{timeout}} och tvingades avslutas',
  task_round_failed:
    'Det schemalagda uppdraget {{command}} misslyckades den här omgången, och schemaläggningen fortsätter',
  task_lease_failed:
    'Det schemalagda uppdraget {{command}} kunde inte upprätthålla kapplöpningen och försöker igen snart',
});
