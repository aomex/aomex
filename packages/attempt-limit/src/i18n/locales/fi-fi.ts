import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fi-fi */
export default I18n.satisfies(zh).define({
  empty_key: 'key ei saa olla tyhjä',
  invalid_limit: 'limitin on oltava positiivinen kokonaisluku, saatiin: {{limit}}',
  invalid_window: 'window.durationin on oltava positiivinen kesto, saatiin: {{duration}}',
  invalid_lockout: 'lockoutin on oltava positiivinen kesto, saatiin: {{lockout}}',
  invalid_window_mode: 'window.moden on oltava fixed tai sliding, saatiin: {{mode}}',
  atomic_payload_invalid:
    'Yritysrajoituksen atomiskripti palautti tuloksen, jota ei voi jäsentää',
});
