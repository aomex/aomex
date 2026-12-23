import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ro-RO */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Clientului îi lipsește metoda transaction',
  invalid_transaction_client: 'Callback-ul tranzacției a primit un client invalid',
  nested_transaction_unsupported:
    'Clientul de tranzacție curent nu acceptă tranzacții imbricate',
  root_only_inside_transaction:
    'Nu se poate apela {{method}} cât timp o tranzacție este activă; apelul nu va fi redirecționat către clientul din afara tranzacției',
  invalid_transaction_input:
    'Într-o tranzacție deschisă, argumentul trebuie să fie o funcție callback',
  missing_member: 'Nu s-a găsit {{method}}',
  record_already_exists: 'Înregistrarea există deja',
  invalid_table: 'Trebuie furnizat un obiect tabel Drizzle',
  invalid_output_entity: 'Trebuie furnizată o tabelă sau o vizualizare Drizzle',
  invalid_enum: 'Trebuie furnizat un enum Drizzle',
  invalid_column_value: 'Valoarea coloanei este nevalidă',
});
