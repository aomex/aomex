import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** be-by */
export default I18n.satisfies(zh).define({
  empty_key: 'key не можа быць пустым',
  invalid_limit: 'limit павінен быць дадатным цэлым лікам, атрымана: {{limit}}',
  invalid_amount:
    'amount павінен быць дадатным цэлым лікам не большым за limit, атрымана: {{amount}}',
  invalid_window:
    'window.duration павінен быць дадатнай працягласцю, атрымана: {{duration}}',
  invalid_time_zone:
    'window.timeZone не з’яўляецца дапушчальным часавым поясам IANA, атрымана: {{timeZone}}',
  atomic_payload_invalid: 'Атамны скрыпт квоты вярнуў вынік, які немагчыма разабраць',
});
