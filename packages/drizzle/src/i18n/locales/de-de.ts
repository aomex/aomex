import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** de-DE */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Dem Client fehlt die Methode transaction',
  invalid_transaction_client:
    'Der Transaktionsrückruf hat einen ungültigen Client erhalten',
  nested_transaction_unsupported:
    'Der aktuelle Transaktionsclient unterstützt keine verschachtelten Transaktionen',
  root_only_inside_transaction:
    '{{method}} kann während einer laufenden Transaktion nicht aufgerufen werden; der Aufruf wird nicht an den Client außerhalb der Transaktion weitergeleitet',
  invalid_transaction_input:
    'In einer bereits geöffneten Transaktion muss das Transaktionsargument eine Rückruffunktion sein',
  missing_member: '{{method}} wurde nicht gefunden',
  record_already_exists: 'Der Datensatz ist bereits vorhanden',
  invalid_table: 'Es muss ein Drizzle-Tabellenobjekt übergeben werden',
  invalid_output_entity: 'Es muss eine Drizzle-Tabelle oder -Sicht übergeben werden',
  invalid_enum: 'Es muss ein Drizzle-Enum übergeben werden',
  invalid_column_value: 'Der Spaltenwert ist ungültig',
});
