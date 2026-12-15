import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** zh-hk */
export default I18n.satisfies(zh).define({
  empty_key: 'key 不能為空',
  invalid_limit: 'limit 必須為正整數，收到：{{limit}}',
  invalid_window: 'window.duration 必須為正數時長，收到：{{duration}}',
  invalid_lockout: 'lockout 必須為正數時長，收到：{{lockout}}',
  invalid_window_mode: 'window.mode 必須是 fixed 或 sliding，收到：{{mode}}',
  atomic_payload_invalid: '嘗試限制原子腳本返回了無法解析的結果',
});
