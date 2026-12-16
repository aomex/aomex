import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fr-fr */
export default I18n.satisfies(zh).define({
  empty_key: 'key ne doit pas être vide',
  invalid_limit: 'limit doit être un entier positif, reçu : {{limit}}',
  invalid_amount:
    'amount doit être un entier positif ne dépassant pas limit, reçu : {{amount}}',
  invalid_window: 'window.duration doit être une durée positive, reçu : {{duration}}',
  invalid_time_zone:
    'window.timeZone n’est pas un fuseau IANA valide, reçu : {{timeZone}}',
  atomic_payload_invalid:
    'Le script atomique de quota a renvoyé un résultat impossible à analyser',
});
