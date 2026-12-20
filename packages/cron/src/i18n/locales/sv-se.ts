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
  invalid_max_old_space_size:
    'Ogiltigt maxOldSpaceSize för den schemalagda uppgiften {{command}}: {{size}} (måste vara ett heltal större än 0, i MiB)',
  invalid_max_old_space_size_percentage:
    'Ogiltigt maxOldSpaceSize för den schemalagda uppgiften {{command}}: {{size}} (procenten måste vara större än 0 och högst 100, till exempel 20%)',
  invalid_uv_threadpool_size:
    "Ogiltigt uvThreadpoolSize för den schemalagda uppgiften {{command}}: {{size}} (måste vara ett heltal från 1 till 1024 eller 'system')",
  invalid_v8_pool_size:
    "Ogiltigt v8PoolSize för den schemalagda uppgiften {{command}}: {{size}} (måste vara ett heltal från 1 till 16 eller 'system')",
  invalid_malloc_arena_max:
    "Ogiltigt mallocArenaMax för den schemalagda uppgiften {{command}}: {{size}} (måste vara ett heltal större än 0 eller 'system')",
  task_not_exited:
    'Det schemalagda uppdraget {{command}} avslutades inte normalt och tvingades avslutas',
  task_stuck_timeout:
    'Det schemalagda uppdraget {{command}} fastnade längre än {{timeout}} och tvingades avslutas',
  task_round_failed:
    'Det schemalagda uppdraget {{command}} misslyckades den här omgången, och schemaläggningen fortsätter',
  task_lease_failed:
    'Det schemalagda uppdraget {{command}} kunde inte upprätthålla kapplöpningen och försöker igen snart',
});
