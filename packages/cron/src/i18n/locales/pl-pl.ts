import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pl-PL */
export default I18n.satisfies(zh).define({
  eject: 'Eksportuj listę zaplanowanych zadań',
  start: 'Rozpocznij zaplanowane zadanie',
  stop: 'Zatrzymaj zaplanowane zadania',
  stats: 'Sprawdź status realizacji zaplanowanych zadań',
  not_started: 'Zaplanowane zadanie nie zostało uruchomione, port: {{port}}',
  invalid_cron_time:
    'Nieprawidłowe wyrażenie cron zaplanowanego zadania {{command}}: {{time}}',
  invalid_port:
    'Zaplanowane zadania używają nieprawidłowego portu usługi: {{port}} (prawidłowy zakres: 1-65535)',
  invalid_stuck_timeout:
    'Nieprawidłowy limit czasu utknięcia zaplanowanego zadania {{command}}: {{timeout}} (musi być większy od 0)',
  invalid_max_old_space_size:
    'Nieprawidłowy maxOldSpaceSize zaplanowanego zadania {{command}}: {{size}} (musi być liczbą całkowitą większą od 0, w MiB)',
  invalid_max_old_space_size_percentage:
    'Nieprawidłowy maxOldSpaceSize zaplanowanego zadania {{command}}: {{size}} (procent musi być większy od 0 i nie większy niż 100, na przykład 20%)',
  invalid_uv_threadpool_size:
    "Nieprawidłowy uvThreadpoolSize zaplanowanego zadania {{command}}: {{size}} (musi być liczbą całkowitą od 1 do 1024 lub 'system')",
  invalid_v8_pool_size:
    "Nieprawidłowy v8PoolSize zaplanowanego zadania {{command}}: {{size}} (musi być liczbą całkowitą od 1 do 16 lub 'system')",
  invalid_malloc_arena_max:
    "Nieprawidłowy mallocArenaMax zaplanowanego zadania {{command}}: {{size}} (musi być liczbą całkowitą większą od 0 lub 'system')",
  task_not_exited:
    'Zaplanowane zadanie {{command}} nie zakończyło się normalnie i zostało wymuszone',
  task_stuck_timeout:
    'Zaplanowane zadanie {{command}} utknęło na dłużej niż {{timeout}} i zostało wymuszone',
  task_round_failed:
    'Zaplanowane zadanie {{command}} nie powiodło się w tej rundzie, a planowanie trwa dalej',
  task_lease_failed:
    'Zaplanowane zadanie {{command}} nie utrzymało wyścigu i wkrótce spróbuje ponownie',
});
