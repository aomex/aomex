import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** gl-ES */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Fáltalle ao cliente o método $transaction',
  invalid_transaction_client:
    'A chamada de retorno da transacción recibiu un cliente non válido',
  nested_transaction_unsupported:
    'O cliente de transacción actual non admite transaccións aniñadas',
  nested_transaction_array:
    'Non se pode usar a forma de matriz dentro dunha transacción xa aberta; use unha chamada de retorno',
  root_only_inside_transaction:
    'Non se pode chamar a {{method}} mentres hai unha transacción en curso; esta chamada non se redirixirá ao cliente fóra da transacción',
  invalid_transaction_input:
    'Dentro dunha transacción xa aberta, o argumento da transacción debe ser unha función de chamada de retorno',
  invalid_extends_result: '$extends debe devolver un obxecto cliente',
  missing_member: 'Non se atopa {{method}}',
  record_already_exists: 'O rexistro xa existe',
});
