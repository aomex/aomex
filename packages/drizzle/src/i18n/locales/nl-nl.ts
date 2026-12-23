import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nl-NL */
export default I18n.satisfies(zh).define({
  missing_transaction: 'De client mist de methode transaction',
  invalid_transaction_client: 'De transactiecallback ontving een ongeldige client',
  nested_transaction_unsupported:
    'De huidige transactieclient ondersteunt geen geneste transacties',
  root_only_inside_transaction:
    '{{method}} kan niet worden aangeroepen terwijl een transactie actief is; de aanroep gaat niet naar de client buiten de transactie',
  invalid_transaction_input:
    'In een geopende transactie moet het argument een callbackfunctie zijn',
  missing_member: 'Kan {{method}} niet vinden',
  record_already_exists: 'Het record bestaat al',
  invalid_table: 'Er moet een Drizzle-tabelobject worden doorgegeven',
  invalid_output_entity: 'Er moet een Drizzle-tabel of -view worden doorgegeven',
  invalid_enum: 'Er moet een Drizzle-enum worden doorgegeven',
  invalid_column_value: 'De kolomwaarde is ongeldig',
});
