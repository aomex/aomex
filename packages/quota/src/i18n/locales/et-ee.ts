import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** et-ee */
export default I18n.satisfies(zh).define({
  empty_key: 'key ei tohi olla tühi',
  invalid_limit: 'limit peab olema positiivne täisarv, saadud: {{limit}}',
  invalid_amount:
    'amount peab olema positiivne täisarv, mis ei ületa limit väärtust, saadud: {{amount}}',
  invalid_window: 'window.duration peab olema positiivne kestus, saadud: {{duration}}',
  invalid_time_zone: 'window.timeZone ei ole kehtiv IANA ajavöönd, saadud: {{timeZone}}',
  atomic_payload_invalid: 'Kvoodi aatomskript tagastas tulemuse, mida ei saa parsida',
});
