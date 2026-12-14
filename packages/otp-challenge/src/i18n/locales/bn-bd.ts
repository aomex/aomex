import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bn-bd */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper খালি হতে পারে না',
  empty_destination: 'destination খালি হতে পারে না',
  invalid_ttl: 'ttl অবশ্যই ধনাত্মক সময়কাল হতে হবে, প্রাপ্ত: {{ttl}}',
  invalid_cooldown: 'cooldown অবশ্যই ধনাত্মক সময়কাল হতে হবে, প্রাপ্ত: {{cooldown}}',
  invalid_max_attempts:
    'maxAttempts অবশ্যই ধনাত্মক পূর্ণসংখ্যা হতে হবে, প্রাপ্ত: {{maxAttempts}}',
  invalid_code_length: 'codeLength অবশ্যই ৪–১২ এর পূর্ণসংখ্যা হতে হবে, প্রাপ্ত: {{codeLength}}',
});
