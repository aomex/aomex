import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hi-in */
export default I18n.satisfies(zh).define({
  empty_key: 'key खाली नहीं हो सकता',
  invalid_limit: 'limit धनात्मक पूर्णांक होना चाहिए, प्राप्त: {{limit}}',
  invalid_window: 'window.duration धनात्मक अवधि होनी चाहिए, प्राप्त: {{duration}}',
  invalid_lockout: 'lockout धनात्मक अवधि होनी चाहिए, प्राप्त: {{lockout}}',
  invalid_window_mode: 'window.mode fixed या sliding होना चाहिए, प्राप्त: {{mode}}',
  atomic_payload_invalid:
    'प्रयास सीमा की परमाणु स्क्रिप्ट ने ऐसा परिणाम लौटाया जिसे पार्स नहीं किया जा सकता',
});
