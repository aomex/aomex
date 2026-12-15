import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** km-kh */
export default I18n.satisfies(zh).define({
  empty_key: 'key មិនអាចទទេបានទេ',
  invalid_limit: 'limit ត្រូវតែជាចំនួនគត់វិជ្ជមាន ទទួលបាន៖ {{limit}}',
  invalid_window: 'window.duration ត្រូវតែជារយៈពេលវិជ្ជមាន ទទួលបាន៖ {{duration}}',
  invalid_lockout: 'lockout ត្រូវតែជារយៈពេលវិជ្ជមាន ទទួលបាន៖ {{lockout}}',
  invalid_window_mode: 'window.mode ត្រូវតែជា fixed ឬ sliding ទទួលបាន៖ {{mode}}',
  atomic_payload_invalid: 'ស្គ្រីបអាតូមនៃការកំណត់ការព្យាយាមបានត្រឡប់លទ្ធផលដែលមិនអាចញែកបាន',
});
