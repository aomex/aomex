import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-BR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'O cliente não tem o método transaction',
  invalid_transaction_client: 'O callback da transação recebeu um cliente inválido',
  nested_transaction_unsupported:
    'O cliente de transação atual não oferece suporte a transações aninhadas',
  root_only_inside_transaction:
    'Não é possível chamar {{method}} enquanto uma transação estiver ativa; a chamada não será encaminhada ao cliente fora da transação',
  invalid_transaction_input:
    'Dentro de uma transação aberta, o argumento deve ser uma função de callback',
  missing_member: 'Não foi possível encontrar {{method}}',
  record_already_exists: 'O registro já existe',
  invalid_table: 'É necessário informar um objeto de tabela do Drizzle',
  invalid_output_entity: 'É necessário informar uma tabela ou view do Drizzle',
  invalid_enum: 'É necessário informar um enum do Drizzle',
  invalid_column_value: 'O valor da coluna é inválido',
});
