import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ca-es */
export default I18n.satisfies(zh).define({
  empty_key: 'key no pot estar buit',
  invalid_limit: 'limit ha de ser un enter positiu, rebut: {{limit}}',
  invalid_amount:
    'amount ha de ser un enter positiu no superior a limit, rebut: {{amount}}',
  invalid_window: 'window.duration ha de ser una durada positiva, rebut: {{duration}}',
  invalid_time_zone:
    'window.timeZone no és una zona horària IANA vàlida, rebut: {{timeZone}}',
  atomic_payload_invalid:
    'L’script atòmic de quota ha retornat un resultat que no es pot analitzar',
});
