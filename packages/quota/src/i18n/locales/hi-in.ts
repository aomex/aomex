import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hi-in */
export default I18n.satisfies(zh).define({
  empty_key: 'key खाली नहीं हो सकता',
  invalid_limit: 'limit धनात्मक पूर्णांक होना चाहिए, प्राप्त: {{limit}}',
  invalid_amount:
    'amount धनात्मक पूर्णांक होना चाहिए और limit से अधिक नहीं होना चाहिए, प्राप्त: {{amount}}',
  invalid_window: 'window.duration धनात्मक अवधि होनी चाहिए, प्राप्त: {{duration}}',
  invalid_time_zone: 'window.timeZone मान्य IANA समय क्षेत्र नहीं है, प्राप्त: {{timeZone}}',
  atomic_payload_invalid:
    'कोटा परमाणु स्क्रिप्ट ने ऐसा परिणाम लौटाया जिसे पार्स नहीं किया जा सकता',
});
