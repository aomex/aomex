import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** be-by */
export default I18n.satisfies(zh).define({
  empty_key: 'key не можа быць пустым',
  invalid_limit: 'limit павінен быць дадатным цэлым, атрымана: {{limit}}',
  invalid_window:
    'window.duration павінен быць дадатнай працягласцю, атрымана: {{duration}}',
  invalid_lockout: 'lockout павінен быць дадатнай працягласцю, атрымана: {{lockout}}',
  invalid_window_mode: 'window.mode павінен быць fixed або sliding, атрымана: {{mode}}',
  atomic_payload_invalid:
    'Атамны скрыпт абмежавання спроб вярнуў вынік, які немагчыма разабраць',
});
