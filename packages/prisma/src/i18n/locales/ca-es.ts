import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ca-ES */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Al client li falta el mètode $transaction',
  invalid_transaction_client:
    'La crida de retorn de la transacció ha rebut un client no vàlid',
  nested_transaction_unsupported:
    'El client de transacció actual no admet transaccions imbricades',
  nested_transaction_array:
    'No es pot usar la forma de matriu dins d’una transacció ja oberta; feu servir una crida de retorn',
  root_only_inside_transaction:
    'No es pot cridar {{method}} mentre hi ha una transacció en curs; aquesta crida no es redirigirà al client de fora de la transacció',
  invalid_transaction_input:
    'Dins d’una transacció ja oberta, l’argument de la transacció ha de ser una funció de crida de retorn',
  invalid_extends_result: '$extends ha de retornar un objecte client',
  missing_member: 'No s’ha trobat {{method}}',
  record_already_exists: 'El registre ja existeix',
});
