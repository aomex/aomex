import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nb-no */
export default I18n.satisfies(zh).define({
  empty_key: 'key kan ikke være tom',
  invalid_limit: 'limit må være et positivt heltall, mottatt: {{limit}}',
  invalid_amount:
    'amount må være et positivt heltall som ikke overstiger limit, mottatt: {{amount}}',
  invalid_window: 'window.duration må være en positiv varighet, mottatt: {{duration}}',
  invalid_time_zone:
    'window.timeZone er ikke en gyldig IANA-tidssone, mottatt: {{timeZone}}',
  atomic_payload_invalid:
    'Kvotas atomiske skript returnerte et resultat som ikke kan tolkes',
});
