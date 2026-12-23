import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** lv-LV */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klientam trūkst metodes transaction',
  invalid_transaction_client: 'Darījuma atzvans saņēma nederīgu klientu',
  nested_transaction_unsupported:
    'Pašreizējais darījuma klients neatbalsta ligzdotus darījumus',
  root_only_inside_transaction:
    'Darījuma laikā nevar izsaukt {{method}}; izsaukums netiks novirzīts uz klientu ārpus darījuma',
  invalid_transaction_input: 'Atvērtā darījumā argumentam jābūt atzvana funkcijai',
  missing_member: 'Nevar atrast {{method}}',
  record_already_exists: 'Ieraksts jau pastāv',
  invalid_table: 'Jānodod Drizzle tabulas objekts',
  invalid_output_entity: 'Jānodod Drizzle tabula vai skats',
  invalid_enum: 'Jānodod Drizzle enumerācija',
  invalid_column_value: 'Kolonnas vērtība nav derīga',
});
