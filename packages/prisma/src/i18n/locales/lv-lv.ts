import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lv-LV */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klientam trūkst metodes $transaction',
  invalid_transaction_client: 'Transakcijas atzvans saņēma nederīgu klientu',
  nested_transaction_unsupported:
    'Pašreizējais transakcijas klients neatbalsta ligzdotas transakcijas',
  nested_transaction_array:
    'Jau atvērtā transakcijā nevar izmantot masīva formu, izmantojiet atzvanu',
  root_only_inside_transaction:
    'Transakcijas laikā nevar izsaukt {{method}}; šis izsaukums netiks novirzīts uz klientu ārpus transakcijas',
  invalid_transaction_input:
    'Jau atvērtā transakcijā transakcijas argumentam jābūt atzvana funkcijai',
  invalid_extends_result: '$extends jāatgriež klienta objekts',
  missing_member: 'Nevar atrast {{method}}',
  record_already_exists: 'Ieraksts jau pastāv',
});
