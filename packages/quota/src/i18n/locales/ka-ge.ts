import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ka-ge */
export default I18n.satisfies(zh).define({
  empty_key: 'key არ შეიძლება იყოს ცარიელი',
  invalid_limit: 'limit უნდა იყოს დადებითი მთელი რიცხვი, მიღებულია: {{limit}}',
  invalid_amount:
    'amount უნდა იყოს დადებითი მთელი რიცხვი, რომელიც არ აღემატება limit-ს, მიღებულია: {{amount}}',
  invalid_window:
    'window.duration უნდა იყოს დადებითი ხანგრძლივობა, მიღებულია: {{duration}}',
  invalid_time_zone:
    'window.timeZone არ არის მოქმედი IANA დროის სარტყელი, მიღებულია: {{timeZone}}',
  atomic_payload_invalid:
    'კვოტის ატომურმა სკრიპტმა დააბრუნა შედეგი, რომლის გარჩევაც შეუძლებელია',
});
