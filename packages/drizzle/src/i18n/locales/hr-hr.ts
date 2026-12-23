import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hr-HR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klijentu nedostaje metoda transaction',
  invalid_transaction_client: 'Povratni poziv transakcije primio je nevaljanog klijenta',
  nested_transaction_unsupported:
    'Trenutačni klijent transakcije ne podržava ugniježđene transakcije',
  root_only_inside_transaction:
    '{{method}} se ne može pozvati dok je transakcija aktivna; poziv se neće preusmjeriti na klijenta izvan transakcije',
  invalid_transaction_input: 'U otvorenoj transakciji argument mora biti povratni poziv',
  missing_member: 'Nije moguće pronaći {{method}}',
  record_already_exists: 'Zapis već postoji',
  invalid_table: 'Potrebno je predati objekt tablice Drizzle',
  invalid_output_entity: 'Potrebno je predati tablicu ili pogled Drizzle',
  invalid_enum: 'Potrebno je predati enum Drizzle',
  invalid_column_value: 'Vrijednost stupca nije valjana',
});
