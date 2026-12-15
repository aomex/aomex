import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ca-es */
export default I18n.satisfies(zh).define({
  empty_key: 'key no pot estar buit',
  invalid_limit: 'limit ha de ser un enter positiu, rebut: {{limit}}',
  invalid_window: 'window.duration ha de ser una durada positiva, rebut: {{duration}}',
  invalid_lockout: 'lockout ha de ser una durada positiva, rebut: {{lockout}}',
  invalid_window_mode: 'window.mode ha de ser fixed o sliding, rebut: {{mode}}',
  atomic_payload_invalid:
    "L'script atòmic del límit d'intents ha retornat un resultat que no es pot analitzar",
});
