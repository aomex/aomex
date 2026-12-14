import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** vi-vn */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper không được để trống',
  empty_destination: 'destination không được để trống',
  invalid_ttl: 'ttl phải là khoảng thời gian dương, nhận được: {{ttl}}',
  invalid_cooldown: 'cooldown phải là khoảng thời gian dương, nhận được: {{cooldown}}',
  invalid_max_attempts: 'maxAttempts phải là số nguyên dương, nhận được: {{maxAttempts}}',
  invalid_code_length:
    'codeLength phải là số nguyên từ 4 đến 12, nhận được: {{codeLength}}',
});
