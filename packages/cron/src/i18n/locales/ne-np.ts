import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ne-NP */
export default I18n.satisfies(zh).define({
  eject: 'निर्धारित कार्य सूची निर्यात गर्नुहोस्',
  start: 'निर्धारित कार्य सुरु गर्नुहोस्',
  stop: 'निर्धारित कार्यहरू रोक्नुहोस्',
  stats: 'निर्धारित कार्यहरूको कार्यान्वयन स्थिति जाँच गर्नुहोस्',
  not_started: 'निर्धारित कार्य सुरु भएको छैन, पोर्ट: {{port}}',
  invalid_cron_time: 'निर्धारित कार्य {{command}} को क्रोन अभिव्यक्ति अवैध छ: {{time}}',
  invalid_port:
    'निर्धारित कार्यहरूले अमान्य सेवा पोर्ट प्रयोग गरेका छन्: {{port}} (मान्य दायरा: 1-65535)',
  invalid_stuck_timeout:
    'निर्धारित कार्य {{command}} को अड्किने समय सीमा अमान्य छ: {{timeout}} (० भन्दा ठूलो हुनुपर्छ)',
  invalid_max_old_space_size:
    'निर्धारित कार्य {{command}} को maxOldSpaceSize अमान्य छ: {{size}} (० भन्दा ठूलो पूर्णांक हुनुपर्छ, एकाइ MiB)',
  invalid_max_old_space_size_percentage:
    'निर्धारित कार्य {{command}} को maxOldSpaceSize अमान्य छ: {{size}} (प्रतिशत ० भन्दा ठूलो र १०० भन्दा बढी हुनु हुँदैन, उदाहरण २०%)',
  invalid_uv_threadpool_size:
    "निर्धारित कार्य {{command}} को uvThreadpoolSize अमान्य छ: {{size}} (१ देखि १०२४ सम्मको पूर्णांक हुनुपर्छ, वा 'system')",
  invalid_v8_pool_size:
    "निर्धारित कार्य {{command}} को v8PoolSize अमान्य छ: {{size}} (१ देखि १६ सम्मको पूर्णांक हुनुपर्छ, वा 'system')",
  invalid_malloc_arena_max:
    "निर्धारित कार्य {{command}} को mallocArenaMax अमान्य छ: {{size}} (० भन्दा ठूलो पूर्णांक हुनुपर्छ, वा 'system')",
  task_not_exited: 'निर्धारित कार्य {{command}} सामान्य रूपमा बाहिर निस्किएन र जबरजस्ती रोकियो',
  task_stuck_timeout:
    'निर्धारित कार्य {{command}} {{timeout}} भन्दा बढी अड्कियो र जबरजस्ती रोकियो',
  task_round_failed: 'निर्धारित कार्य {{command}} यो चरणमा असफल भयो, तालिका जारी रहन्छ',
  task_lease_failed:
    'निर्धारित कार्य {{command}} ले दौड कायम राख्न सकेन, केही बेरपछि फेरि प्रयास हुन्छ',
});
