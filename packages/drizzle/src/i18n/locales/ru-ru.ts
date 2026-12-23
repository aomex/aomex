import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ru-RU */
export default I18n.satisfies(zh).define({
  missing_transaction: 'У клиента нет метода transaction',
  invalid_transaction_client: 'Обратный вызов транзакции получил недопустимый клиент',
  nested_transaction_unsupported:
    'Текущий клиент транзакции не поддерживает вложенные транзакции',
  root_only_inside_transaction:
    'Нельзя вызывать {{method}} во время транзакции; вызов не будет перенаправлен клиенту вне транзакции',
  invalid_transaction_input:
    'Внутри открытой транзакции аргумент должен быть функцией обратного вызова',
  missing_member: 'Не удалось найти {{method}}',
  record_already_exists: 'Запись уже существует',
  invalid_table: 'Нужно передать объект таблицы Drizzle',
  invalid_output_entity: 'Нужно передать таблицу или представление Drizzle',
  invalid_enum: 'Нужно передать перечисление Drizzle',
  invalid_column_value: 'Недопустимое значение столбца',
});
