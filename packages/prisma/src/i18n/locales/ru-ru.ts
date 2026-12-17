import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ru-RU */
export default I18n.satisfies(zh).define({
  missing_transaction: 'У клиента нет метода $transaction',
  invalid_transaction_client: 'Обратный вызов транзакции получил недопустимый клиент',
  nested_transaction_unsupported:
    'Текущий клиент транзакции не поддерживает вложенные транзакции',
  nested_transaction_array:
    'В уже открытой транзакции нельзя использовать форму массива, используйте обратный вызов',
  root_only_inside_transaction:
    'Во время транзакции нельзя вызвать {{method}}; этот вызов не будет перенаправлен клиенту вне транзакции',
  invalid_transaction_input:
    'В уже открытой транзакции аргумент транзакции должен быть функцией обратного вызова',
  invalid_extends_result: '$extends должен вернуть объект клиента',
  missing_member: 'Не найден {{method}}',
  record_already_exists: 'Запись уже существует',
});
