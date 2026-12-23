import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** it-IT */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Al client manca il metodo transaction',
  invalid_transaction_client:
    'Il callback della transazione ha ricevuto un client non valido',
  nested_transaction_unsupported:
    'Il client di transazione corrente non supporta le transazioni nidificate',
  root_only_inside_transaction:
    'Impossibile chiamare {{method}} mentre una transazione è attiva; la chiamata non verrà inoltrata al client fuori dalla transazione',
  invalid_transaction_input:
    'In una transazione già aperta, l’argomento deve essere una funzione di callback',
  missing_member: 'Impossibile trovare {{method}}',
  record_already_exists: 'Il record esiste già',
  invalid_table: 'È necessario passare un oggetto tabella Drizzle',
  invalid_output_entity: 'È necessario passare una tabella o una vista Drizzle',
  invalid_enum: 'È necessario passare un’enumerazione Drizzle',
  invalid_column_value: 'Il valore della colonna non è valido',
});
