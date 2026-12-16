import { I18n } from '@aomex/common';

export const zh = I18n.define({
  empty_key: 'key 不能为空',
  invalid_limit: 'limit 必须为正整数，收到：{{limit}}',
  invalid_amount: 'amount 必须为正整数且不超过 limit，收到：{{amount}}',
  invalid_window: 'window.duration 必须为正数时长，收到：{{duration}}',
  invalid_time_zone: 'window.timeZone 不是合法的 IANA 时区，收到：{{timeZone}}',
  atomic_payload_invalid: '额度原子脚本返回了无法解析的结果',
});
