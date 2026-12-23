import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** es-ES */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Al cliente le falta el método transaction',
  invalid_transaction_client:
    'La devolución de llamada de la transacción recibió un cliente no válido',
  nested_transaction_unsupported:
    'El cliente de transacción actual no admite transacciones anidadas',
  root_only_inside_transaction:
    'No se puede llamar a {{method}} mientras hay una transacción activa; la llamada no pasará al cliente fuera de la transacción',
  invalid_transaction_input:
    'Dentro de una transacción abierta, el argumento debe ser una función de devolución de llamada',
  missing_member: 'No se encuentra {{method}}',
  record_already_exists: 'El registro ya existe',
  invalid_table: 'Debe pasarse un objeto de tabla de Drizzle',
  invalid_output_entity: 'Debe pasarse una tabla o vista de Drizzle',
  invalid_enum: 'Debe pasarse una enumeración de Drizzle',
  invalid_column_value: 'El valor de la columna no es válido',
});
