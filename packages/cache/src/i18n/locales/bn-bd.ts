import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bn-BD */
export default I18n.satisfies(zh).define({
  wrong_type: 'মান ভুল ধরনের',
  not_integer: 'মান একটি পূর্ণসংখ্যা নয়',
  single_flight_no_result: 'singleFlight ভাগ করা ফলাফল পায়নি',
  atomic_keys_mismatch:
    'অ্যাটমিক স্ক্রিপ্ট যে কী সংখ্যা ঘোষণা করেছে তা প্রদত্ত সংখ্যার সাথে মেলে না, ঘোষিত {{expected}}, প্রকৃত {{actual}}',
  atomic_key_not_allowed: 'অ্যাটমিক স্ক্রিপ্ট অঘোষিত কীতে প্রবেশ নিষেধ করে: {{key}}',
  atomic_num_keys_invalid:
    'অ্যাটমিক স্ক্রিপ্টের numKeys অবশ্যই ঋণাত্মক নয় এমন পূর্ণসংখ্যা হতে হবে, প্রাপ্ত: {{numKeys}}',
  atomic_result_invalid: 'অ্যাটমিক স্ক্রিপ্টকে অবশ্যই স্ট্রিং ফেরত দিতে হবে',
  atomic_flow_empty_steps: 'অ্যাটমিক ফ্লো steps খালি হতে পারে না',
  atomic_flow_bad_key: 'অ্যাটমিক ফ্লো KEYS সূচক অবৈধ: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'অ্যাটমিক ফ্লো ARGV সূচক অবৈধ: {{argv}}',
  atomic_flow_bad_ref: 'অ্যাটমিক ফ্লো ref নাম অবৈধ: {{ref}}',
  atomic_flow_missing_ref:
    'অ্যাটমিক ফ্লো এমন ref ব্যবহার করেছে যার মান নির্ধারণ করা হয়নি: {{ref}}',
  atomic_flow_no_return: 'অ্যাটমিক ফ্লো return চালায়নি',
  atomic_flow_bad_number:
    'অ্যাটমিক ফ্লো এমন মান পেয়েছে যা সসীম সংখ্যা হিসেবে ব্যবহার করা যায় না: {{value}}',
  atomic_flow_bad_px:
    'অ্যাটমিক ফ্লো মেয়াদ অবশ্যই ধনাত্মক পূর্ণসংখ্যার মিলিসেকেন্ড হতে হবে, প্রাপ্ত: {{px}}',
  atomic_flow_bad_rank:
    'অ্যাটমিক ফ্লো-এর সজ্জিত সেটের সূচক অবশ্যই পূর্ণসংখ্যা হতে হবে, প্রাপ্ত: {{rank}}',
  atomic_flow_empty_cond: 'অ্যাটমিক ফ্লো and/or শর্ত খালি হতে পারে না',
  atomic_flow_duplicate_key: 'অ্যাটমিক ফ্লো কী নাম পুনরাবৃত্ত: {{name}}',
  atomic_flow_unknown_key: 'অ্যাটমিক ফ্লো অঘোষিত কী নাম ব্যবহার করেছে: {{name}}',
  atomic_flow_empty_key_name: 'অ্যাটমিক ফ্লো কী নাম খালি হতে পারে না',
  atomic_key_missing: 'অ্যাটমিক ফ্লোতে কী নেই: {{name}}',
  atomic_flow_duplicate_argv: 'অ্যাটমিক ফ্লো প্যারামিটার নাম পুনরাবৃত্ত: {{name}}',
  atomic_flow_unknown_argv: 'অ্যাটমিক ফ্লো অঘোষিত প্যারামিটার নাম ব্যবহার করেছে: {{name}}',
  atomic_flow_empty_argv_name: 'অ্যাটমিক ফ্লো প্যারামিটার নাম খালি হতে পারে না',
  atomic_argv_missing: 'অ্যাটমিক ফ্লোতে প্যারামিটার নেই: {{name}}',
});
