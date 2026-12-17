import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fi-FI */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Asiakkaalta puuttuu metodi $transaction',
  invalid_transaction_client: 'Tapahtuman takaisinkutsu sai virheellisen asiakkaan',
  nested_transaction_unsupported:
    'Nykyinen tapahtuma-asiakas ei tue sisäkkäisiä tapahtumia',
  nested_transaction_array:
    'Jo avatussa tapahtumassa ei voi käyttää taulukkomuotoa, käytä takaisinkutsua',
  root_only_inside_transaction:
    '{{method}} ei voi kutsua tapahtuman aikana; kutsua ei ohjata tapahtuman ulkopuoliselle asiakkaalle',
  invalid_transaction_input:
    'Jo avatussa tapahtumassa tapahtuman argumentin on oltava takaisinkutsufunktio',
  invalid_extends_result: '$extendsin on palautettava asiakasobjekti',
  missing_member: 'Kohdetta {{method}} ei löydy',
  record_already_exists: 'Tietue on jo olemassa',
});
