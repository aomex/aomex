import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ro-RO */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Clientului îi lipsește metoda $transaction',
  invalid_transaction_client: 'Apelul invers al tranzacției a primit un client nevalid',
  nested_transaction_unsupported:
    'Clientul de tranzacție curent nu acceptă tranzacții imbricate',
  nested_transaction_array:
    'Forma de tablou nu poate fi folosită într-o tranzacție deja deschisă, folosiți un apel invers',
  root_only_inside_transaction:
    '{{method}} nu poate fi apelat în timpul unei tranzacții; acest apel nu va fi redirecționat către clientul din afara tranzacției',
  invalid_transaction_input:
    'Într-o tranzacție deja deschisă, argumentul tranzacției trebuie să fie o funcție de apel invers',
  invalid_extends_result: '$extends trebuie să returneze un obiect client',
  missing_member: '{{method}} nu a fost găsit',
  record_already_exists: 'Înregistrarea există deja',
});
