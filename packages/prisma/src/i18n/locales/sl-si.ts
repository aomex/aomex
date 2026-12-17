import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sl-SI */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Odjemalcu manjka metoda $transaction',
  invalid_transaction_client: 'Povratni klic transakcije je prejel neveljaven odjemalec',
  nested_transaction_unsupported:
    'Trenutni odjemalec transakcije ne podpira vgnezdenih transakcij',
  nested_transaction_array:
    'V že odprti transakciji ni mogoče uporabiti oblike polja, uporabite povratni klic',
  root_only_inside_transaction:
    'Med potekom transakcije ni mogoče klicati {{method}}; ta klic ne bo preusmerjen na odjemalca zunaj transakcije',
  invalid_transaction_input:
    'V že odprti transakciji mora biti argument transakcije funkcija povratnega klica',
  invalid_extends_result: '$extends mora vrniti predmet odjemalca',
  missing_member: '{{method}} ni mogoče najti',
  record_already_exists: 'Zapis že obstaja',
});
