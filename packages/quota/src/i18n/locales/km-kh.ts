import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** km-kh */
export default I18n.satisfies(zh).define({
  empty_key: 'key មិនអាចទទេបានទេ',
  invalid_limit: 'limit ត្រូវតែជាចំនួនគត់វិជ្ជមាន ទទួលបាន៖ {{limit}}',
  invalid_amount: 'amount ត្រូវតែជាចំនួនគត់វិជ្ជមានដែលមិនលើស limit ទទួលបាន៖ {{amount}}',
  invalid_window: 'window.duration ត្រូវតែជារយៈពេលវិជ្ជមាន ទទួលបាន៖ {{duration}}',
  invalid_time_zone: 'window.timeZone មិនមែនជាតំបន់ម៉ោង IANA ត្រឹមត្រូវទេ ទទួលបាន៖ {{timeZone}}',
  atomic_payload_invalid: 'ស្គ្រីបអវូមនៃកូតាបានត្រឡប់លទ្ធផលដែលមិនអាចញែកបាន',
});
