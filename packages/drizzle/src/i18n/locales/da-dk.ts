import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** da-DK */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klienten mangler metoden transaction',
  invalid_transaction_client: 'Transaktionens callback modtog en ugyldig klient',
  nested_transaction_unsupported:
    'Den aktuelle transaktionsklient understøtter ikke indlejrede transaktioner',
  root_only_inside_transaction:
    '{{method}} kan ikke kaldes, mens en transaktion er aktiv; kaldet sendes ikke til klienten uden for transaktionen',
  invalid_transaction_input: 'I en åben transaktion skal argumentet være et callback',
  missing_member: 'Kan ikke finde {{method}}',
  record_already_exists: 'Posten findes allerede',
  invalid_table: 'Der skal angives et Drizzle-tabelobjekt',
  invalid_output_entity: 'Der skal angives en Drizzle-tabel eller -visning',
  invalid_enum: 'Der skal angives en Drizzle-enum',
  invalid_column_value: 'Kolonneværdien er ugyldig',
});
