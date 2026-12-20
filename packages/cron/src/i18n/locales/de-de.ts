import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** de-DE */
export default I18n.satisfies(zh).define({
  eject: 'Geplante Aufgabenliste exportieren',
  start: 'Starten Sie eine geplante Aufgabe',
  stop: 'Stoppen Sie geplante Aufgaben',
  stats: 'Überprüfen Sie den Ausführungsstatus geplanter Aufgaben',
  not_started: 'Die geplante Aufgabe wurde nicht gestartet, Port: {{port}}',
  invalid_cron_time:
    'Ungültiger Cron-Ausdruck für den geplanten Task {{command}}: {{time}}',
  invalid_port:
    'Die geplanten Tasks verwenden einen ungültigen Dienstport: {{port}} (gültiger Bereich: 1-65535)',
  invalid_stuck_timeout:
    'Ungültiges Hänger-Timeout für den geplanten Task {{command}}: {{timeout}} (muss größer als 0 sein)',
  invalid_max_old_space_size:
    'Ungültiges maxOldSpaceSize für den geplanten Task {{command}}: {{size}} (muss eine ganze Zahl größer als 0 sein, in MiB)',
  invalid_max_old_space_size_percentage:
    'Ungültiges maxOldSpaceSize für den geplanten Task {{command}}: {{size}} (der Prozentsatz muss größer als 0 und höchstens 100 sein, zum Beispiel 20%)',
  invalid_uv_threadpool_size:
    "Ungültiges uvThreadpoolSize für den geplanten Task {{command}}: {{size}} (muss eine ganze Zahl von 1 bis 1024 sein oder 'system')",
  invalid_v8_pool_size:
    "Ungültiges v8PoolSize für den geplanten Task {{command}}: {{size}} (muss eine ganze Zahl von 1 bis 16 sein oder 'system')",
  invalid_malloc_arena_max:
    "Ungültiges mallocArenaMax für den geplanten Task {{command}}: {{size}} (muss eine ganze Zahl größer als 0 sein oder 'system')",
  task_not_exited:
    'Der geplante Task {{command}} wurde nicht normal beendet und zwangsweise beendet',
  task_stuck_timeout:
    'Der geplante Task {{command}} ist länger als {{timeout}} hängen geblieben und wurde zwangsweise beendet',
  task_round_failed:
    'Der geplante Task {{command}} ist in dieser Runde fehlgeschlagen, die Planung läuft weiter',
  task_lease_failed:
    'Der geplante Task {{command}} konnte das Rennen nicht aufrechterhalten und versucht es gleich erneut',
});
