import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bg-BG */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Клиентът няма метод $transaction',
  invalid_transaction_client:
    'Обратното извикване на транзакцията получи невалиден клиент',
  nested_transaction_unsupported:
    'Текущият клиент на транзакцията не поддържа вложени транзакции',
  nested_transaction_array:
    'В вече отворена транзакция не може да се използва форма с масив, използвайте обратно извикване',
  root_only_inside_transaction:
    'По време на транзакция не може да се извика {{method}}, извикването няма да бъде пренасочено към клиента извън транзакцията',
  invalid_transaction_input:
    'В вече отворена транзакция аргументът на транзакцията трябва да е функция за обратно извикване',
  invalid_extends_result: '$extends трябва да върне обект клиент',
  missing_member: 'Не е намерен {{method}}',
  record_already_exists: 'Записът вече съществува',
});
