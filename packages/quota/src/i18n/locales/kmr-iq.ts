import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** kmr-iq */
export default I18n.satisfies(zh).define({
  empty_key: 'key nikare vala be',
  invalid_limit: 'limit divê hejmareke temam a erênî be, hatî wergirtin: {{limit}}',
  invalid_amount:
    'amount divê hejmareke temam a erênî be ku ji limit mezintir nebe, hatî wergirtin: {{amount}}',
  invalid_window: 'window.duration divê demeke erênî be, hatî wergirtin: {{duration}}',
  invalid_time_zone:
    'window.timeZone ne herêmeke demê ya IANA ya derbasdar e, hatî wergirtin: {{timeZone}}',
  atomic_payload_invalid: 'Skripta atomî ya kotayê encamek vegerand ku nayê şîrovekirin',
});
