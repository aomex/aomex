import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fi-fi */
export default I18n.satisfies(zh).define({
  empty_key: 'key ei saa olla tyhjä',
  invalid_limit: 'limitin on oltava positiivinen kokonaisluku, saatu: {{limit}}',
  invalid_amount:
    'amountin on oltava positiivinen kokonaisluku, joka ei ylitä limit-arvoa, saatu: {{amount}}',
  invalid_window: 'window.durationin on oltava positiivinen kesto, saatu: {{duration}}',
  invalid_time_zone:
    'window.timeZone ei ole kelvollinen IANA-aikavyöhyke, saatu: {{timeZone}}',
  atomic_payload_invalid:
    'Kiintiön atominen skripti palautti tuloksen, jota ei voi jäsentää',
});
