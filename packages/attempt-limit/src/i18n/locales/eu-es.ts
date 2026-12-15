import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** eu-es */
export default I18n.satisfies(zh).define({
  empty_key: 'key ezin da hutsik egon',
  invalid_limit: 'limit zenbaki oso positiboa izan behar da, jasotakoa: {{limit}}',
  invalid_window:
    'window.duration iraupen positiboa izan behar da, jasotakoa: {{duration}}',
  invalid_lockout: 'lockout iraupen positiboa izan behar da, jasotakoa: {{lockout}}',
  invalid_window_mode: 'window.mode fixed edo sliding izan behar da, jasotakoa: {{mode}}',
  atomic_payload_invalid:
    'Saiakera-mugaren script atomikoak analizatu ezin den emaitza bat itzuli du',
});
