import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** km-KH */
export default I18n.satisfies(zh).define({
  eject: 'នាំចេញបញ្ជីកិច្ចការដែលបានគ្រោងទុក',
  start: 'ចាប់ផ្តើមកិច្ចការដែលបានគ្រោងទុក',
  stop: 'បញ្ឈប់កិច្ចការដែលបានកំណត់ពេល',
  stats: 'ពិនិត្យស្ថានភាពប្រតិបត្តិនៃកិច្ចការដែលបានកំណត់ពេល',
  not_started: 'កិច្ចការដែលបានគ្រោងទុកមិនត្រូវបានចាប់ផ្តើមទេ ច្រក៖ {{port}}',
  invalid_cron_time: 'កន្សោម cron របស់ភារកិច្ចកាលវិភាគ {{command}} មិនត្រឹមត្រូវ៖ {{time}}',
  invalid_port: 'ភារកិច្ចកាលវិភាគបានប្រើច្រកសេវាមិនត្រឹមត្រូវ៖ {{port}} (ជួរដែលមានសុពលភាព៖ 1-65535)',
  invalid_stuck_timeout:
    'រយៈពេលជាប់គាំងរបស់ភារកិច្ចកាលវិភាគ {{command}} មិនត្រឹមត្រូវ៖ {{timeout}} (ត្រូវតែធំជាង 0)',
  invalid_max_old_space_size:
    'maxOldSpaceSize របស់ភារកិច្ចកាលវិភាគ {{command}} មិនត្រឹមត្រូវ៖ {{size}} (ត្រូវតែជាចំនួនគត់ធំជាង 0 ឯកតា MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize របស់ភារកិច្ចកាលវិភាគ {{command}} មិនត្រឹមត្រូវ៖ {{size}} (ភាគរយត្រូវតែធំជាង 0 ហើយមិនលើស 100 ឧទាហរណ៍ 20%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize របស់ភារកិច្ចកាលវិភាគ {{command}} មិនត្រឹមត្រូវ៖ {{size}} (ត្រូវតែជាចំនួនគត់ពី 1 ដល់ 1024 ឬ 'system')",
  invalid_v8_pool_size:
    "v8PoolSize របស់ភារកិច្ចកាលវិភាគ {{command}} មិនត្រឹមត្រូវ៖ {{size}} (ត្រូវតែជាចំនួនគត់ពី 1 ដល់ 16 ឬ 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax របស់ភារកិច្ចកាលវិភាគ {{command}} មិនត្រឹមត្រូវ៖ {{size}} (ត្រូវតែជាចំនួនគត់ធំជាង 0 ឬ 'system')",
  task_not_exited: 'ភារកិច្ចកាលវិភាគ {{command}} មិនបានចេញជាធម្មតាទេ ហើយត្រូវបានបញ្ឈប់ដោយបង្ខំ',
  task_stuck_timeout:
    'ភារកិច្ចកាលវិភាគ {{command}} ជាប់គាំងលើស {{timeout}} ហើយត្រូវបានបញ្ឈប់ដោយបង្ខំ',
  task_round_failed: 'ភារកិច្ចកាលវិភាគ {{command}} បរាជ័យនៅជុំនេះ ហើយការកំណត់ពេលបន្ត',
  task_lease_failed:
    'ភារកិច្ចកាលវិភាគ {{command}} មិនអាចរក្សាការប្រកួតបានទេ ហើយនឹងព្យាយាមម្តងទៀតក្នុងពេលឆាប់ៗ',
});
