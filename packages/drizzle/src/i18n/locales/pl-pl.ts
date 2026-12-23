import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pl-PL */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klient nie ma metody transaction',
  invalid_transaction_client:
    'Wywołanie zwrotne transakcji otrzymało nieprawidłowego klienta',
  nested_transaction_unsupported:
    'Bieżący klient transakcji nie obsługuje transakcji zagnieżdżonych',
  root_only_inside_transaction:
    'Nie można wywołać {{method}} w trakcie transakcji; wywołanie nie zostanie przekierowane do klienta poza transakcją',
  invalid_transaction_input: 'W otwartej transakcji argument musi być funkcją zwrotną',
  missing_member: 'Nie znaleziono {{method}}',
  record_already_exists: 'Rekord już istnieje',
  invalid_table: 'Należy przekazać obiekt tabeli Drizzle',
  invalid_output_entity: 'Należy przekazać tabelę lub widok Drizzle',
  invalid_enum: 'Należy przekazać wyliczenie Drizzle',
  invalid_column_value: 'Wartość kolumny jest nieprawidłowa',
});
