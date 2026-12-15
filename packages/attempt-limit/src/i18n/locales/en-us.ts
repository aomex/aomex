import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

export const en = I18n.satisfies(zh).define({
  empty_key: 'key must not be empty',
  invalid_limit: 'limit must be a positive integer, got: {{limit}}',
  invalid_window: 'window.duration must be a positive duration, got: {{duration}}',
  invalid_lockout: 'lockout must be a positive duration, got: {{lockout}}',
  invalid_window_mode: 'window.mode must be fixed or sliding, got: {{mode}}',
  atomic_payload_invalid: 'attempt-limit atomic script returned an unparseable result',
});
