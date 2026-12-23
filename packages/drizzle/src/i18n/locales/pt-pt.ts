import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pt-PT */
export default I18n.satisfies(zh).define({
  missing_transaction: 'O cliente não tem o método transaction',
  invalid_transaction_client: 'O callback da transação recebeu um cliente inválido',
  nested_transaction_unsupported:
    'O cliente de transação atual não suporta transações aninhadas',
  root_only_inside_transaction:
    'Não é possível chamar {{method}} enquanto uma transação estiver ativa; a chamada não será encaminhada para o cliente fora da transação',
  invalid_transaction_input:
    'Dentro de uma transação aberta, o argumento deve ser uma função de callback',
  missing_member: 'Não foi possível encontrar {{method}}',
  record_already_exists: 'O registo já existe',
  invalid_table: 'É necessário indicar um objeto de tabela do Drizzle',
  invalid_output_entity: 'É necessário indicar uma tabela ou vista do Drizzle',
  invalid_enum: 'É necessário indicar um enum do Drizzle',
  invalid_column_value: 'O valor da coluna é inválido',
});
