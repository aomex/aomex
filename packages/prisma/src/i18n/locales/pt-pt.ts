import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-PT */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Falta ao cliente o método $transaction',
  invalid_transaction_client:
    'A função de retorno da transação recebeu um cliente inválido',
  nested_transaction_unsupported:
    'O cliente de transação atual não suporta transações encadeadas',
  nested_transaction_array:
    'A forma de array não pode ser usada numa transação já aberta; utilize uma função de retorno',
  root_only_inside_transaction:
    'Não é possível chamar {{method}} enquanto uma transação está em curso; esta chamada não será encaminhada para o cliente fora da transação',
  invalid_transaction_input:
    'Numa transação já aberta, o argumento da transação tem de ser uma função de retorno',
  invalid_extends_result: '$extends tem de devolver um objeto cliente',
  missing_member: 'Não foi possível encontrar {{method}}',
  record_already_exists: 'O registo já existe',
});
