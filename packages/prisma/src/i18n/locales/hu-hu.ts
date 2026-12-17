import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hu-HU */
export default I18n.satisfies(zh).define({
  missing_transaction: 'A kliensből hiányzik a $transaction metódus',
  invalid_transaction_client: 'A tranzakció visszahívása érvénytelen klienst kapott',
  nested_transaction_unsupported:
    'Az aktuális tranzakciós kliens nem támogatja a beágyazott tranzakciókat',
  nested_transaction_array:
    'Már megnyitott tranzakcióban nem használható a tömbforma, használjon visszahívást',
  root_only_inside_transaction:
    'Tranzakció közben nem hívható a {{method}}; a hívás nem kerül át a tranzakción kívüli kliensre',
  invalid_transaction_input:
    'Már megnyitott tranzakcióban a tranzakció argumentumának visszahívási függvénynek kell lennie',
  invalid_extends_result: 'A $extends kliensobjektumot kell visszaadjon',
  missing_member: 'A {{method}} nem található',
  record_already_exists: 'A rekord már létezik',
});
