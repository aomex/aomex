import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** km-kh */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper មិនអាចទទេបានទេ',
  empty_destination: 'destination មិនអាចទទេបានទេ',
  invalid_ttl: 'ttl ត្រូវតែជារយៈពេលវិជ្ជមាន ទទួលបាន៖ {{ttl}}',
  invalid_cooldown: 'cooldown ត្រូវតែជារយៈពេលវិជ្ជមាន ទទួលបាន៖ {{cooldown}}',
  invalid_max_attempts: 'maxAttempts ត្រូវតែជាចំនួនគត់វិជ្ជមាន ទទួលបាន៖ {{maxAttempts}}',
  invalid_code_length: 'codeLength ត្រូវតែជាចំនួនគត់ពី 4 ដល់ 12 ទទួលបាន៖ {{codeLength}}',
});
