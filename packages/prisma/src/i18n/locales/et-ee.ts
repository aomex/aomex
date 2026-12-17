import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** et-EE */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Kliendil puudub meetod $transaction',
  invalid_transaction_client: 'Tehingu tagasikutse sai vigase kliendi',
  nested_transaction_unsupported: 'Praegune tehinguklient ei toeta pesastatud tehinguid',
  nested_transaction_array:
    'Juba avatud tehingus ei saa kasutada massiivi vormi, kasutage tagasikutset',
  root_only_inside_transaction:
    'Käimasoleva tehingu ajal ei saa kutsuda {{method}}; seda kutset ei suunata tehinguvälisele kliendile',
  invalid_transaction_input:
    'Juba avatud tehingus peab tehingu argument olema tagasikutsefunktsioon',
  invalid_extends_result: '$extends peab tagastama kliendiobjekti',
  missing_member: 'Ei leitud {{method}}',
  record_already_exists: 'Kirje on juba olemas',
});
