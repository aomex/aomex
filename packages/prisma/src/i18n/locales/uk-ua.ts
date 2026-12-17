import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uk-UA */
export default I18n.satisfies(zh).define({
  missing_transaction: 'У клієнта немає методу $transaction',
  invalid_transaction_client: 'Зворотний виклик транзакції отримав недійсний клієнт',
  nested_transaction_unsupported:
    'Поточний клієнт транзакції не підтримує вкладені транзакції',
  nested_transaction_array:
    'У вже відкритій транзакції не можна використовувати форму масиву, скористайтеся зворотним викликом',
  root_only_inside_transaction:
    'Під час транзакції не можна викликати {{method}}; цей виклик не буде спрямовано на клієнт поза транзакцією',
  invalid_transaction_input:
    'У вже відкритій транзакції аргумент транзакції має бути функцією зворотного виклику',
  invalid_extends_result: '$extends має повернути об’єкт клієнта',
  missing_member: 'Не знайдено {{method}}',
  record_already_exists: 'Запис уже існує',
});
