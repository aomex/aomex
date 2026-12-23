import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** uk-UA */
export default I18n.satisfies(zh).define({
  missing_transaction: 'У клієнта немає методу transaction',
  invalid_transaction_client: 'Зворотний виклик транзакції отримав недійсний клієнт',
  nested_transaction_unsupported:
    'Поточний клієнт транзакції не підтримує вкладені транзакції',
  root_only_inside_transaction:
    'Не можна викликати {{method}} під час транзакції; виклик не буде переспрямовано клієнту поза транзакцією',
  invalid_transaction_input:
    'У відкритій транзакції аргумент має бути функцією зворотного виклику',
  missing_member: 'Не вдалося знайти {{method}}',
  record_already_exists: 'Запис уже існує',
  invalid_table: 'Потрібно передати об’єкт таблиці Drizzle',
  invalid_output_entity: 'Потрібно передати таблицю або подання Drizzle',
  invalid_enum: 'Потрібно передати перелік Drizzle',
  invalid_column_value: 'Неприпустиме значення стовпця',
});
