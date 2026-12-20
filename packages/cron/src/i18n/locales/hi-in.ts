import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hi-IN */
export default I18n.satisfies(zh).define({
  eject: 'निर्धारित कार्य सूची निर्यात करें',
  start: 'एक निर्धारित कार्य प्रारंभ करें',
  stop: 'निर्धारित कार्य रोकें',
  stats: 'निर्धारित कार्यों की निष्पादन स्थिति की जाँच करें',
  not_started: 'निर्धारित कार्य प्रारंभ नहीं हुआ है, पोर्ट: {{port}}',
  invalid_cron_time: 'निर्धारित कार्य {{command}} की क्रॉन अभिव्यक्ति अमान्य है: {{time}}',
  invalid_port:
    'निर्धारित कार्यों ने एक अमान्य सेवा पोर्ट का उपयोग किया: {{port}} (मान्य सीमा: 1-65535)',
  invalid_stuck_timeout:
    'निर्धारित कार्य {{command}} की अटकने की समय सीमा अमान्य है: {{timeout}} (0 से बड़ी होनी चाहिए)',
  invalid_max_old_space_size:
    'निर्धारित कार्य {{command}} का maxOldSpaceSize अमान्य है: {{size}} (0 से बड़ा पूर्णांक होना चाहिए, इकाई MiB)',
  invalid_max_old_space_size_percentage:
    'निर्धारित कार्य {{command}} का maxOldSpaceSize अमान्य है: {{size}} (प्रतिशत 0 से बड़ा और 100 से अधिक नहीं होना चाहिए, उदाहरण 20%)',
  invalid_uv_threadpool_size:
    "निर्धारित कार्य {{command}} का uvThreadpoolSize अमान्य है: {{size}} (1 से 1024 तक का पूर्णांक होना चाहिए, या 'system')",
  invalid_v8_pool_size:
    "निर्धारित कार्य {{command}} का v8PoolSize अमान्य है: {{size}} (1 से 16 तक का पूर्णांक होना चाहिए, या 'system')",
  invalid_malloc_arena_max:
    "निर्धारित कार्य {{command}} का mallocArenaMax अमान्य है: {{size}} (0 से बड़ा पूर्णांक होना चाहिए, या 'system')",
  task_not_exited:
    'निर्धारित कार्य {{command}} सामान्य रूप से बाहर नहीं निकला और जबरन समाप्त कर दिया गया',
  task_stuck_timeout:
    'निर्धारित कार्य {{command}} {{timeout}} से अधिक समय तक अटका रहा और उसे जबरन समाप्त कर दिया गया',
  task_round_failed: 'निर्धारित कार्य {{command}} इस दौर में विफल रहा, शेड्यूलिंग जारी रहती है',
  task_lease_failed:
    'निर्धारित कार्य {{command}} दौड़ बनाए नहीं रख सका, थोड़ी देर बाद फिर कोशिश होगी',
});
