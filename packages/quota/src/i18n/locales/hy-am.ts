import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hy-am */
export default I18n.satisfies(zh).define({
  empty_key: 'key-ը չի կարող դատարկ լինել',
  invalid_limit: 'limit-ը պետք է լինի դրական ամբողջ թիվ, ստացվել է՝ {{limit}}',
  invalid_amount:
    'amount-ը պետք է լինի դրական ամբողջ թիվ՝ չգերազանցելով limit-ը, ստացվել է՝ {{amount}}',
  invalid_window:
    'window.duration-ը պետք է լինի դրական տևողություն, ստացվել է՝ {{duration}}',
  invalid_time_zone:
    'window.timeZone-ը վավեր IANA ժամային գոտի չէ, ստացվել է՝ {{timeZone}}',
  atomic_payload_invalid: 'Քվոտայի ատոմային սկրիպտը վերադարձրեց չվերլուծվող արդյունք',
});
