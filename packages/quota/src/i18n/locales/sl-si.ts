import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sl-si */
export default I18n.satisfies(zh).define({
  empty_key: 'key ne sme biti prazen',
  invalid_limit: 'limit mora biti pozitivno celo število, prejeto: {{limit}}',
  invalid_amount:
    'amount mora biti pozitivno celo število, ki ne presega limit, prejeto: {{amount}}',
  invalid_window: 'window.duration mora biti pozitivno trajanje, prejeto: {{duration}}',
  invalid_time_zone:
    'window.timeZone ni veljavno časovno območje IANA, prejeto: {{timeZone}}',
  atomic_payload_invalid:
    'Atomski skript kvote je vrnil rezultat, ki ga ni mogoče razčleniti',
});
