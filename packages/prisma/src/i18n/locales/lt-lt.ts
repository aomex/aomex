import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lt-LT */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klientas neturi metodo $transaction',
  invalid_transaction_client: 'Transakcijos atgalinis iškvietimas gavo netinkamą klientą',
  nested_transaction_unsupported:
    'Dabartinis transakcijos klientas nepalaiko įdėtųjų transakcijų',
  nested_transaction_array:
    'Jau atidarytoje transakcijoje negalima naudoti masyvo formos, naudokite atgalinį iškvietimą',
  root_only_inside_transaction:
    'Vykstant transakcijai negalima kviesti {{method}}; šis kvietimas nebus nukreiptas į klientą už transakcijos ribų',
  invalid_transaction_input:
    'Jau atidarytoje transakcijoje transakcijos argumentas turi būti atgalinio iškvietimo funkcija',
  invalid_extends_result: '$extends turi grąžinti kliento objektą',
  missing_member: 'Nepavyko rasti {{method}}',
  record_already_exists: 'Įrašas jau yra',
});
