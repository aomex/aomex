import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sk-SK */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klientovi chýba metóda transaction',
  invalid_transaction_client: 'Spätné volanie transakcie dostalo neplatného klienta',
  nested_transaction_unsupported:
    'Aktuálny transakčný klient nepodporuje vnorené transakcie',
  root_only_inside_transaction:
    'Počas transakcie nemožno volať {{method}}; volanie sa nepresmeruje na klienta mimo transakcie',
  invalid_transaction_input: 'V otvorenej transakcii musí byť argument spätné volanie',
  missing_member: 'Nepodarilo sa nájsť {{method}}',
  record_already_exists: 'Záznam už existuje',
  invalid_table: 'Je potrebné odovzdať objekt tabuľky Drizzle',
  invalid_output_entity: 'Je potrebné odovzdať tabuľku alebo pohľad Drizzle',
  invalid_enum: 'Je potrebné odovzdať výčet Drizzle',
  invalid_column_value: 'Hodnota stĺpca je neplatná',
});
