import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ka-ge */
export default I18n.satisfies(zh).define({
  empty_key: 'key არ შეიძლება იყოს ცარიელი',
  invalid_limit: 'limit უნდა იყოს დადებითი მთელი რიცხვი, მიღებულია: {{limit}}',
  invalid_window:
    'window.duration უნდა იყოს დადებითი ხანგრძლივობა, მიღებულია: {{duration}}',
  invalid_lockout: 'lockout უნდა იყოს დადებითი ხანგრძლივობა, მიღებულია: {{lockout}}',
  invalid_window_mode: 'window.mode უნდა იყოს fixed ან sliding, მიღებულია: {{mode}}',
  atomic_payload_invalid:
    'მცდელობების შეზღუდვის ატომურმა სკრიპტმა დააბრუნა შედეგი, რომლის დამუშავებაც შეუძლებელია',
});
