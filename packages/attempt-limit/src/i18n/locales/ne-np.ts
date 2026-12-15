import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ne-np */
export default I18n.satisfies(zh).define({
  empty_key: 'key खाली हुन सक्दैन',
  invalid_limit: 'limit धनात्मक पूर्णांक हुनुपर्छ, प्राप्त: {{limit}}',
  invalid_window: 'window.duration धनात्मक अवधि हुनुपर्छ, प्राप्त: {{duration}}',
  invalid_lockout: 'lockout धनात्मक अवधि हुनुपर्छ, प्राप्त: {{lockout}}',
  invalid_window_mode: 'window.mode fixed वा sliding हुनुपर्छ, प्राप्त: {{mode}}',
  atomic_payload_invalid: 'प्रयास सीमाको आणविक स्क्रिप्टले पार्स गर्न नसकिने परिणाम फर्कायो',
});
