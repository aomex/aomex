import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hu-HU */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Az ügyfélből hiányzik a transaction metódus',
  invalid_transaction_client: 'A tranzakció visszahívása érvénytelen ügyfelet kapott',
  nested_transaction_unsupported:
    'A jelenlegi tranzakciós ügyfél nem támogatja a beágyazott tranzakciókat',
  root_only_inside_transaction:
    'A {{method}} nem hívható tranzakció közben; a hívás nem kerül át a tranzakción kívüli ügyfélhez',
  invalid_transaction_input:
    'Nyitott tranzakcióban az argumentumnak visszahívó függvénynek kell lennie',
  missing_member: 'A {{method}} nem található',
  record_already_exists: 'A rekord már létezik',
  invalid_table: 'Drizzle táblaobjektumot kell átadni',
  invalid_output_entity: 'Drizzle táblát vagy nézetet kell átadni',
  invalid_enum: 'Drizzle enumot kell átadni',
  invalid_column_value: 'Az oszlop értéke érvénytelen',
});
