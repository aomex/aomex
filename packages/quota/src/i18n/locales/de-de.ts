import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** de-de */
export default I18n.satisfies(zh).define({
  empty_key: 'key darf nicht leer sein',
  invalid_limit: 'limit muss eine positive Ganzzahl sein, erhalten: {{limit}}',
  invalid_amount:
    'amount muss eine positive Ganzzahl sein und darf limit nicht überschreiten, erhalten: {{amount}}',
  invalid_window: 'window.duration muss eine positive Dauer sein, erhalten: {{duration}}',
  invalid_time_zone:
    'window.timeZone ist keine gültige IANA-Zeitzone, erhalten: {{timeZone}}',
  atomic_payload_invalid:
    'Das atomare Kontingentskript hat ein nicht auswertbares Ergebnis zurückgegeben',
});
