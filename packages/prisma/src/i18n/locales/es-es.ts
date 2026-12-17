import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** es-ES */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Al cliente le falta el método $transaction',
  invalid_transaction_client:
    'La retrollamada de la transacción recibió un cliente no válido',
  nested_transaction_unsupported:
    'El cliente de transacción actual no admite transacciones anidadas',
  nested_transaction_array:
    'No se puede usar la forma de array dentro de una transacción ya abierta; use una retrollamada',
  root_only_inside_transaction:
    'No se puede llamar a {{method}} mientras hay una transacción en curso; esta llamada no se redirigirá al cliente fuera de la transacción',
  invalid_transaction_input:
    'Dentro de una transacción ya abierta, el argumento de la transacción debe ser una función de retrollamada',
  invalid_extends_result: '$extends debe devolver un objeto cliente',
  missing_member: 'No se encuentra {{method}}',
  record_already_exists: 'El registro ya existe',
});
