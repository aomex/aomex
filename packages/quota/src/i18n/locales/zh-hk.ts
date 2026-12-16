import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** zh-hk */
export default I18n.satisfies(zh).define({
  empty_key: 'key 不能為空',
  invalid_limit: 'limit 必須為正整數，收到：{{limit}}',
  invalid_amount: 'amount 必須為正整數且不超過 limit，收到：{{amount}}',
  invalid_window: 'window.duration 必須為正數時長，收到：{{duration}}',
  invalid_time_zone: 'window.timeZone 不是合法的 IANA 時區，收到：{{timeZone}}',
  atomic_payload_invalid: '額度原子腳本返回了無法解析的結果',
});
