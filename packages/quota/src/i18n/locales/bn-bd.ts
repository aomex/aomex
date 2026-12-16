import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bn-bd */
export default I18n.satisfies(zh).define({
  empty_key: 'key খালি হতে পারে না',
  invalid_limit: 'limit ধনাত্মক পূর্ণসংখ্যা হতে হবে, পাওয়া গেছে: {{limit}}',
  invalid_amount:
    'amount ধনাত্মক পূর্ণসংখ্যা হতে হবে এবং limit অতিক্রম করতে পারবে না, পাওয়া গেছে: {{amount}}',
  invalid_window: 'window.duration ধনাত্মক সময়কাল হতে হবে, পাওয়া গেছে: {{duration}}',
  invalid_time_zone: 'window.timeZone বৈধ IANA সময় অঞ্চল নয়, পাওয়া গেছে: {{timeZone}}',
  atomic_payload_invalid: 'কোটার অ্যাটমিক স্ক্রিপ্ট এমন ফল ফিরিয়েছে যা পার্স করা যায় না',
});
