import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

export const en = I18n.satisfies(zh).define({
  empty_key: 'key must not be empty',
  invalid_limit: 'limit must be a positive integer, got: {{limit}}',
  invalid_amount:
    'amount must be a positive integer not greater than limit, got: {{amount}}',
  invalid_window: 'window.duration must be a positive duration, got: {{duration}}',
  invalid_time_zone: 'window.timeZone is not a valid IANA time zone, got: {{timeZone}}',
  atomic_payload_invalid: 'quota atomic script returned an unparseable result',
});
