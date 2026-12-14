import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hi-in */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper खाली नहीं हो सकता',
  empty_destination: 'destination खाली नहीं हो सकता',
  invalid_ttl: 'ttl धनात्मक अवधि होनी चाहिए, प्राप्त: {{ttl}}',
  invalid_cooldown: 'cooldown धनात्मक अवधि होनी चाहिए, प्राप्त: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts धनात्मक पूर्णांक होना चाहिए, प्राप्त: {{maxAttempts}}',
  invalid_code_length:
    'codeLength 4 से 12 के बीच का पूर्णांक होना चाहिए, प्राप्त: {{codeLength}}',
});
