import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fi-FI */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Asiakkaalta puuttuu transaction-metodi',
  invalid_transaction_client: 'Tapahtuman takaisinkutsu sai virheellisen asiakkaan',
  nested_transaction_unsupported:
    'Nykyinen tapahtuma-asiakas ei tue sisäkkäisiä tapahtumia',
  root_only_inside_transaction:
    'Kohdetta {{method}} ei voi kutsua tapahtuman aikana; kutsua ei ohjata tapahtuman ulkopuoliseen asiakkaaseen',
  invalid_transaction_input:
    'Avoimessa tapahtumassa argumentin on oltava takaisinkutsufunktio',
  missing_member: 'Kohdetta {{method}} ei löydy',
  record_already_exists: 'Tietue on jo olemassa',
  invalid_table: 'Anna Drizzle-tauluolio',
  invalid_output_entity: 'Anna Drizzle-taulu tai näkymä',
  invalid_enum: 'Anna Drizzle-enum',
  invalid_column_value: 'Sarakkeen arvo on virheellinen',
});
