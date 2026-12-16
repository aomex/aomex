import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** eu-es */
export default I18n.satisfies(zh).define({
  empty_key: 'key ezin da hutsik egon',
  invalid_limit: 'limit zenbaki oso positiboa izan behar da, jasotakoa: {{limit}}',
  invalid_amount:
    'amount zenbaki oso positiboa izan behar da eta ezin du limit gainditu, jasotakoa: {{amount}}',
  invalid_window:
    'window.duration iraupen positiboa izan behar da, jasotakoa: {{duration}}',
  invalid_time_zone:
    'window.timeZone ez da IANA ordu-zona balioduna, jasotakoa: {{timeZone}}',
  atomic_payload_invalid: 'Kuotaren script atomikoak aztertu ezin den emaitza itzuli du',
});
