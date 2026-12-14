import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** 繁體中文（台灣） */
export default I18n.satisfies(zh).define({
  empty_pepper: 'pepper 不能為空',
  empty_destination: 'destination 不能為空',
  invalid_ttl: 'ttl 必須為正數時長，收到：{{ttl}}',
  invalid_cooldown: 'cooldown 必須為正數時長，收到：{{cooldown}}',
  invalid_max_attempts: 'maxAttempts 必須為正整數，收到：{{maxAttempts}}',
  invalid_code_length: 'codeLength 必須為 4～12 的整數，收到：{{codeLength}}',
});
