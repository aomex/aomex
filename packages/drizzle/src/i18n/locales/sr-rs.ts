import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sr-RS */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klijentu nedostaje metoda transaction',
  invalid_transaction_client: 'Povratni poziv transakcije je primio nevažećeg klijenta',
  nested_transaction_unsupported:
    'Trenutni klijent transakcije ne podržava ugnežđene transakcije',
  root_only_inside_transaction:
    '{{method}} ne može da se pozove dok je transakcija aktivna; poziv se neće preusmeriti na klijenta van transakcije',
  invalid_transaction_input: 'U otvorenoj transakciji argument mora biti povratni poziv',
  missing_member: 'Nije moguće pronaći {{method}}',
  record_already_exists: 'Zapis već postoji',
  invalid_table: 'Potrebno je proslediti objekat tabele Drizzle',
  invalid_output_entity: 'Potrebno je proslediti tabelu ili pogled Drizzle',
  invalid_enum: 'Potrebno je proslediti enum Drizzle',
  invalid_column_value: 'Вредност колоне није важећа',
});
