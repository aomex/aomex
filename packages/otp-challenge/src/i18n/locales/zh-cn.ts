import { I18n } from '@aomex/common';

export const zh = I18n.define({
  empty_pepper: 'pepper 不能为空',
  empty_destination: 'destination 不能为空',
  invalid_ttl: 'ttl 必须为正数时长，收到：{{ttl}}',
  invalid_cooldown: 'cooldown 必须为正数时长，收到：{{cooldown}}',
  invalid_max_attempts: 'maxAttempts 必须为正整数，收到：{{maxAttempts}}',
  invalid_code_length: 'codeLength 必须为 4～12 的整数，收到：{{codeLength}}',
});
