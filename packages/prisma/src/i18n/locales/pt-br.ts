import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-BR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'O cliente não tem o método $transaction',
  invalid_transaction_client: 'O callback da transação recebeu um cliente inválido',
  nested_transaction_unsupported:
    'O cliente de transação atual não oferece suporte a transações aninhadas',
  nested_transaction_array:
    'A forma de array não pode ser usada em uma transação já aberta; use um callback',
  root_only_inside_transaction:
    'Não é possível chamar {{method}} enquanto uma transação está em andamento; esta chamada não será encaminhada ao cliente fora da transação',
  invalid_transaction_input:
    'Em uma transação já aberta, o argumento da transação deve ser uma função de callback',
  invalid_extends_result: '$extends deve retornar um objeto cliente',
  missing_member: 'Não foi possível encontrar {{method}}',
  record_already_exists: 'O registro já existe',
});
