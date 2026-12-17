import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** it-IT */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Al client manca il metodo $transaction',
  invalid_transaction_client:
    'Il callback della transazione ha ricevuto un client non valido',
  nested_transaction_unsupported:
    'Il client di transazione attuale non supporta le transazioni annidate',
  nested_transaction_array:
    'La forma ad array non può essere usata in una transazione già aperta; usare un callback',
  root_only_inside_transaction:
    'Non è possibile chiamare {{method}} mentre è in corso una transazione; la chiamata non verrà indirizzata al client esterno alla transazione',
  invalid_transaction_input:
    'In una transazione già aperta, l’argomento della transazione deve essere una funzione di callback',
  invalid_extends_result: '$extends deve restituire un oggetto client',
  missing_member: 'Impossibile trovare {{method}}',
  record_already_exists: 'Il record esiste già',
});
