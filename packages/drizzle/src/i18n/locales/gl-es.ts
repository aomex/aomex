import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** gl-ES */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Ao cliente fáltalle o método transaction',
  invalid_transaction_client:
    'A chamada de retorno da transacción recibiu un cliente non válido',
  nested_transaction_unsupported:
    'O cliente de transacción actual non admite transaccións aniñadas',
  root_only_inside_transaction:
    'Non se pode chamar a {{method}} mentres hai unha transacción activa; a chamada non pasará ao cliente fóra da transacción',
  invalid_transaction_input:
    'Dentro dunha transacción aberta, o argumento debe ser unha función de retorno',
  missing_member: 'Non se pode atopar {{method}}',
  record_already_exists: 'O rexistro xa existe',
  invalid_table: 'Hai que pasar un obxecto de táboa de Drizzle',
  invalid_output_entity: 'Hai que pasar unha táboa ou vista de Drizzle',
  invalid_enum: 'Hai que pasar unha enumeración de Drizzle',
  invalid_column_value: 'O valor da columna non é válido',
});
