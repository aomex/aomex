import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kn-IN */
export default I18n.satisfies(zh).define({
  eject: 'ನಿಗದಿತ ಕಾರ್ಯ ಪಟ್ಟಿಯನ್ನು ರಫ್ತು ಮಾಡಿ',
  start: 'ನಿಗದಿತ ಕಾರ್ಯವನ್ನು ಪ್ರಾರಂಭಿಸಿ',
  stop: 'ನಿಗದಿತ ಕಾರ್ಯಗಳನ್ನು ನಿಲ್ಲಿಸಿ',
  stats: 'ನಿಗದಿತ ಕಾರ್ಯಗಳ ಎಕ್ಸಿಕ್ಯೂಶನ್ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ',
  not_started: 'ನಿಗದಿತ ಕಾರ್ಯವನ್ನು ಪ್ರಾರಂಭಿಸಲಾಗಿಲ್ಲ, ಪೋರ್ಟ್: {{port}}',
  invalid_cron_time: 'ನಿಗದಿತ ಕಾರ್ಯ {{command}} ನ ಕ್ರಾನ್ ಅಭಿವ್ಯಕ್ತಿ ಅಮಾನ್ಯವಾಗಿದೆ: {{time}}',
  invalid_port: 'ನಿಗದಿತ ಕಾರ್ಯಗಳು ಅಮಾನ್ಯ ಸೇವಾ ಪೋರ್ಟ್ ಅನ್ನು ಬಳಸಿವೆ: {{port}} (ಮಾನ್ಯ ವ್ಯಾಪ್ತಿ: 1-65535)',
  invalid_stuck_timeout:
    'ನಿಗದಿತ ಕಾರ್ಯ {{command}} ನ ಸಿಲುಕುವ ಕಾಲಮಿತಿ ಅಮಾನ್ಯವಾಗಿದೆ: {{timeout}} (0 ಕ್ಕಿಂತ ಹೆಚ್ಚಾಗಿರಬೇಕು)',
  invalid_max_old_space_size:
    'ನಿಗದಿತ ಕಾರ್ಯ {{command}} ನ maxOldSpaceSize ಅಮಾನ್ಯವಾಗಿದೆ: {{size}} (0 ಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಘಟಕ MiB)',
  invalid_max_old_space_size_percentage:
    'ನಿಗದಿತ ಕಾರ್ಯ {{command}} ನ maxOldSpaceSize ಅಮಾನ್ಯವಾಗಿದೆ: {{size}} (ಶೇಕಡಾ 0 ಕ್ಕಿಂತ ಹೆಚ್ಚು ಮತ್ತು 100 ಕ್ಕಿಂತ ಹೆಚ್ಚಾಗಿರಬಾರದು, ಉದಾಹರಣೆ 20%)',
  invalid_uv_threadpool_size:
    "ನಿಗದಿತ ಕಾರ್ಯ {{command}} ನ uvThreadpoolSize ಅಮಾನ್ಯವಾಗಿದೆ: {{size}} (1 ರಿಂದ 1024 ವರೆಗಿನ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಅಥವಾ 'system')",
  invalid_v8_pool_size:
    "ನಿಗದಿತ ಕಾರ್ಯ {{command}} ನ v8PoolSize ಅಮಾನ್ಯವಾಗಿದೆ: {{size}} (1 ರಿಂದ 16 ವರೆಗಿನ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಅಥವಾ 'system')",
  invalid_malloc_arena_max:
    "ನಿಗದಿತ ಕಾರ್ಯ {{command}} ನ mallocArenaMax ಅಮಾನ್ಯವಾಗಿದೆ: {{size}} (0 ಕ್ಕಿಂತ ಹೆಚ್ಚಿನ ಪೂರ್ಣಾಂಕವಾಗಿರಬೇಕು, ಅಥವಾ 'system')",
  task_not_exited: 'ನಿಗದಿತ ಕಾರ್ಯ {{command}} ಸಾಮಾನ್ಯವಾಗಿ ನಿರ್ಗಮಿಸಲಿಲ್ಲ ಮತ್ತು ಬಲವಂತವಾಗಿ ನಿಲ್ಲಿಸಲಾಗಿದೆ',
  task_stuck_timeout: 'ನಿಗದಿತ ಕಾರ್ಯ {{command}} {{timeout}} ಗಿಂತ ಹೆಚ್ಚು ಸಿಲುಕಿ ಬಲವಂತವಾಗಿ ನಿಲ್ಲಿಸಲಾಗಿದೆ',
  task_round_failed: 'ನಿಗದಿತ ಕಾರ್ಯ {{command}} ಈ ಸುತ್ತಿನಲ್ಲಿ ವಿಫಲವಾಗಿದೆ, ವೇಳಾಪಟ್ಟಿ ಮುಂದುವರಿಯುತ್ತದೆ',
  task_lease_failed:
    'ನಿಗದಿತ ಕಾರ್ಯ {{command}} ಸ್ಪರ್ಧೆಯನ್ನು ಉಳಿಸಿಕೊಳ್ಳಲಿಲ್ಲ, ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುತ್ತದೆ',
});
