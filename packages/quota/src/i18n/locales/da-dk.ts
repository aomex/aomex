import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** da-dk */
export default I18n.satisfies(zh).define({
  empty_key: 'key må ikke være tom',
  invalid_limit: 'limit skal være et positivt heltal, modtaget: {{limit}}',
  invalid_amount:
    'amount skal være et positivt heltal, der ikke overstiger limit, modtaget: {{amount}}',
  invalid_window: 'window.duration skal være en positiv varighed, modtaget: {{duration}}',
  invalid_time_zone:
    'window.timeZone er ikke en gyldig IANA-tidszone, modtaget: {{timeZone}}',
  atomic_payload_invalid:
    'Kvotas atomare script returnerede et resultat, der ikke kan fortolkes',
});
