import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ne-np */
export default I18n.satisfies(zh).define({
  empty_key: 'key खाली हुन सक्दैन',
  invalid_limit: 'limit धनात्मक पूर्णांक हुनुपर्छ, प्राप्त: {{limit}}',
  invalid_amount: 'amount धनात्मक पूर्णांक हुनुपर्छ र limit भन्दा बढी हुनु हुँदैन, प्राप्त: {{amount}}',
  invalid_window: 'window.duration धनात्मक अवधि हुनुपर्छ, प्राप्त: {{duration}}',
  invalid_time_zone: 'window.timeZone मान्य IANA समय क्षेत्र होइन, प्राप्त: {{timeZone}}',
  atomic_payload_invalid: 'कोटाको आणविक स्क्रिप्टले पार्स गर्न नसकिने परिणाम फर्कायो',
});
