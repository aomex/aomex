import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sk-SK */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klient nemá metódu $transaction',
  invalid_transaction_client: 'Spätné volanie transakcie dostalo neplatného klienta',
  nested_transaction_unsupported:
    'Aktuálny transakčný klient nepodporuje vnorené transakcie',
  nested_transaction_array:
    'V už otvorenej transakcii nemožno použiť formu poľa, použite spätné volanie',
  root_only_inside_transaction:
    'Počas prebiehajúcej transakcie nemožno volať {{method}}; toto volanie nebude presmerované na klienta mimo transakcie',
  invalid_transaction_input:
    'V už otvorenej transakcii musí byť argument transakcie funkcia spätného volania',
  invalid_extends_result: '$extends musí vrátiť objekt klienta',
  missing_member: '{{method}} sa nenašiel',
  record_already_exists: 'Záznam už existuje',
});
