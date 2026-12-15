import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** de-de */
export default I18n.satisfies(zh).define({
  empty_key: 'key darf nicht leer sein',
  invalid_limit: 'limit muss eine positive Ganzzahl sein, erhalten: {{limit}}',
  invalid_window: 'window.duration muss eine positive Dauer sein, erhalten: {{duration}}',
  invalid_lockout: 'lockout muss eine positive Dauer sein, erhalten: {{lockout}}',
  invalid_window_mode: 'window.mode muss fixed oder sliding sein, erhalten: {{mode}}',
  atomic_payload_invalid:
    'Das atomare Skript der Versuchsbegrenzung hat ein nicht auswertbares Ergebnis zurückgegeben',
});
