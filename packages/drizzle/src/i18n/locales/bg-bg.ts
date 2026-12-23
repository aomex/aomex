import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bg-BG */
export default I18n.satisfies(zh).define({
  missing_transaction: 'На клиента липсва методът transaction',
  invalid_transaction_client:
    'Обратното извикване на транзакцията получи невалиден клиент',
  nested_transaction_unsupported:
    'Текущият клиент на транзакция не поддържа вложени транзакции',
  root_only_inside_transaction:
    '{{method}} не може да се извика по време на транзакция; извикването няма да се пренасочи към клиента извън транзакцията',
  invalid_transaction_input:
    'В отворена транзакция аргументът трябва да е функция за обратно извикване',
  missing_member: '{{method}} не е намерен',
  record_already_exists: 'Записът вече съществува',
  invalid_table: 'Трябва да се подаде обект на таблица Drizzle',
  invalid_output_entity: 'Трябва да се подаде таблица или изглед Drizzle',
  invalid_enum: 'Трябва да се подаде изброяване Drizzle',
  invalid_column_value: 'Стойността на колоната е невалидна',
});
