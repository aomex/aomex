import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bn-bd */
export default I18n.satisfies(zh).define({
  empty_key: 'key খালি হতে পারে না',
  invalid_limit: 'limit অবশ্যই ধনাত্মক পূর্ণসংখ্যা হতে হবে, প্রাপ্ত: {{limit}}',
  invalid_window: 'window.duration অবশ্যই ধনাত্মক সময়কাল হতে হবে, প্রাপ্ত: {{duration}}',
  invalid_lockout: 'lockout অবশ্যই ধনাত্মক সময়কাল হতে হবে, প্রাপ্ত: {{lockout}}',
  invalid_window_mode: 'window.mode অবশ্যই fixed বা sliding হতে হবে, প্রাপ্ত: {{mode}}',
  atomic_payload_invalid: 'চেষ্টাসীমার অ্যাটমিক স্ক্রিপ্ট এমন ফল ফিরিয়েছে যা পার্স করা যায় না',
});
