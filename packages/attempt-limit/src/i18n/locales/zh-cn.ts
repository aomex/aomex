import { I18n } from '@aomex/common';

export const zh = I18n.define({
  empty_key: 'key 不能为空',
  invalid_limit: 'limit 必须为正整数，收到：{{limit}}',
  invalid_window: 'window.duration 必须为正数时长，收到：{{duration}}',
  invalid_lockout: 'lockout 必须为正数时长，收到：{{lockout}}',
  invalid_window_mode: 'window.mode 必须是 fixed 或 sliding，收到：{{mode}}',
  atomic_payload_invalid: '尝试限制原子脚本返回了无法解析的结果',
});
