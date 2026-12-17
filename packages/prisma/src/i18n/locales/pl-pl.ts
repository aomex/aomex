import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** pl-PL */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klient nie ma metody $transaction',
  invalid_transaction_client:
    'Wywołanie zwrotne transakcji otrzymało nieprawidłowego klienta',
  nested_transaction_unsupported:
    'Bieżący klient transakcji nie obsługuje transakcji zagnieżdżonych',
  nested_transaction_array:
    'W już otwartej transakcji nie można użyć formy tablicowej, użyj wywołania zwrotnego',
  root_only_inside_transaction:
    'Podczas trwania transakcji nie można wywołać {{method}}; to wywołanie nie zostanie skierowane do klienta poza transakcją',
  invalid_transaction_input:
    'W już otwartej transakcji argument transakcji musi być funkcją zwrotną',
  invalid_extends_result: '$extends musi zwrócić obiekt klienta',
  missing_member: 'Nie znaleziono {{method}}',
  record_already_exists: 'Rekord już istnieje',
});
