import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fr-fr */
export default I18n.satisfies(zh).define({
  empty_key: 'key ne doit pas être vide',
  invalid_limit: 'limit doit être un entier positif, reçu : {{limit}}',
  invalid_window: 'window.duration doit être une durée positive, reçu : {{duration}}',
  invalid_lockout: 'lockout doit être une durée positive, reçu : {{lockout}}',
  invalid_window_mode: 'window.mode doit être fixed ou sliding, reçu : {{mode}}',
  atomic_payload_invalid:
    'Le script atomique de limitation des tentatives a renvoyé un résultat impossible à analyser',
});
