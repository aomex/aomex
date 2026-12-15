import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ne-NP */
export default I18n.satisfies(zh).define({
  wrong_type: 'मान गलत प्रकारको छ',
  not_integer: 'मान पूर्णांक होइन',
  single_flight_no_result: 'singleFlight ले साझा परिणाम प्राप्त गरेन',
  atomic_keys_mismatch:
    'आणविक स्क्रिप्टले घोषणा गरेको कुञ्जी सङ्ख्या दिइएको सङ्ख्यासँग मिल्दैन, घोषित {{expected}}, वास्तविक {{actual}}',
  atomic_key_not_allowed: 'आणविक स्क्रिप्टले अघोषित कुञ्जीमा पहुँच निषेध गर्छ: {{key}}',
  atomic_num_keys_invalid:
    'आणविक स्क्रिप्टको numKeys ऋणात्मक नभएको पूर्णांक हुनुपर्छ, प्राप्त: {{numKeys}}',
  atomic_result_invalid: 'आणविक स्क्रिप्टले स्ट्रिङ फर्काउनुपर्छ',
  atomic_flow_empty_steps: 'आणविक प्रवाहको steps खाली हुन सक्दैन',
  atomic_flow_bad_key: 'आणविक प्रवाहको KEYS सूचकाङ्क अमान्य छ: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'आणविक प्रवाहको ARGV सूचकाङ्क अमान्य छ: {{argv}}',
  atomic_flow_bad_ref: 'आणविक प्रवाहको ref नाम अमान्य छ: {{ref}}',
  atomic_flow_missing_ref: 'आणविक प्रवाहले मान नदिइएको ref प्रयोग गर्‍यो: {{ref}}',
  atomic_flow_no_return: 'आणविक प्रवाहले return चलाएन',
  atomic_flow_bad_number:
    'आणविक प्रवाहले सीमित सङ्ख्याका रूपमा प्रयोग गर्न नसकिने मान भेट्टायो: {{value}}',
  atomic_flow_bad_px: 'आणविक प्रवाहको म्याद धनात्मक पूर्णांक मिलिसेकेन्ड हुनुपर्छ, प्राप्त: {{px}}',
  atomic_flow_bad_rank: 'आणविक प्रवाहको क्रमबद्ध समूह सूचकांक पूर्णांक हुनुपर्छ, प्राप्त: {{rank}}',
  atomic_flow_empty_cond: 'आणविक प्रवाहको and/or सर्त खाली हुन सक्दैन',
  atomic_flow_duplicate_key: 'आणविक प्रवाहको कुञ्जी नाम दोहोरिएको छ: {{name}}',
  atomic_flow_unknown_key: 'आणविक प्रवाहले अघोषित कुञ्जी नाम प्रयोग गर्‍यो: {{name}}',
  atomic_flow_empty_key_name: 'आणविक प्रवाहको कुञ्जी नाम खाली हुन सक्दैन',
  atomic_key_missing: 'आणविक प्रवाहमा कुञ्जी छैन: {{name}}',
  atomic_flow_duplicate_argv: 'आणविक प्रवाहको प्यारामिटर नाम दोहोरिएको छ: {{name}}',
  atomic_flow_unknown_argv: 'आणविक प्रवाहले अघोषित प्यारामिटर नाम प्रयोग गर्‍यो: {{name}}',
  atomic_flow_empty_argv_name: 'आणविक प्रवाहको प्यारामिटर नाम खाली हुन सक्दैन',
  atomic_argv_missing: 'आणविक प्रवाहमा प्यारामिटर छैन: {{name}}',
});
