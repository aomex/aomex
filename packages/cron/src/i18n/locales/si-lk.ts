import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** si-LK */
export default I18n.satisfies(zh).define({
  eject: 'නියමිත කාර්ය ලැයිස්තුව නිර්යාත කරන්න',
  start: 'නියමිත කාර්යයක් ආරම්භ කරන්න',
  stop: 'නියමිත කාර්යයන් නවත්වන්න',
  stats: 'නියමිත කාර්යයන් ක්‍රියාත්මක කිරීමේ තත්ත්වය පරීක්ෂා කරන්න',
  not_started: 'නියමිත කාර්යය ආරම්භ කර නැත, වරාය: {{port}}',
  invalid_cron_time: 'නියමිත කාර්යය {{command}} හි ක්‍රෝන් ප්‍රකාශනය වලංගු නොවේ: {{time}}',
  invalid_port:
    'නියමිත කාර්යයන් අවලංගු සේවා පෝට් එකක් භාවිතා කරයි: {{port}} (වලංගු පරාසය: 1-65535)',
  invalid_stuck_timeout:
    'නියමිත කාර්යය {{command}} හි ඇණහිටීමේ කාල සීමාව අවලංගුයි: {{timeout}} (0 ට වඩා වැඩි විය යුතුය)',
  invalid_max_old_space_size:
    'නියමිත කාර්යය {{command}} හි maxOldSpaceSize අවලංගුයි: {{size}} (0 ට වඩා වැඩි පූර්ණ සංඛ්‍යාවක් විය යුතුය, ඒකකය MiB)',
  invalid_max_old_space_size_percentage:
    'නියමිත කාර්යය {{command}} හි maxOldSpaceSize අවලංගුයි: {{size}} (ප්‍රතිශතය 0 ට වඩා වැඩි විය යුතු අතර 100 ට වඩා වැඩි නොවිය යුතුය, උදා: 20%)',
  invalid_uv_threadpool_size:
    "නියමිත කාර්යය {{command}} හි uvThreadpoolSize අවලංගුයි: {{size}} (1 සිට 1024 දක්වා පූර්ණ සංඛ්‍යාවක් විය යුතුය, හෝ 'system')",
  invalid_v8_pool_size:
    "නියමිත කාර්යය {{command}} හි v8PoolSize අවලංගුයි: {{size}} (1 සිට 16 දක්වා පූර්ණ සංඛ්‍යාවක් විය යුතුය, හෝ 'system')",
  invalid_malloc_arena_max:
    "නියමිත කාර්යය {{command}} හි mallocArenaMax අවලංගුයි: {{size}} (0 ට වඩා වැඩි පූර්ණ සංඛ්‍යාවක් විය යුතුය, හෝ 'system')",
  task_not_exited: 'නියමිත කාර්යය {{command}} සාමාන්‍ය ලෙස නිම නොවී බලෙන් අවසන් කරන ලදී',
  task_stuck_timeout:
    'නියමිත කාර්යය {{command}} {{timeout}} ට වඩා වැඩි කාලයක් ඇණහිට බලෙන් අවසන් කරන ලදී',
  task_round_failed: 'නියමිත කාර්යය {{command}} මෙම වටයේ අසාර්ථක විය, කාලසටහන දිගටම පවතී',
  task_lease_failed: 'නියමිත කාර්යය {{command}} තරගය පවත්වා ගත්තේ නැත, ඉක්මනින් නැවත උත්සාහ කරයි',
});
