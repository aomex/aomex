import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ca-ES */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Al client li falta el mètode transaction',
  invalid_transaction_client:
    'La crida de retorn de la transacció ha rebut un client no vàlid',
  nested_transaction_unsupported:
    'El client de transacció actual no admet transaccions imbricades',
  root_only_inside_transaction:
    'No es pot cridar {{method}} mentre hi ha una transacció activa; la crida no passarà al client fora de la transacció',
  invalid_transaction_input:
    'Dins d’una transacció oberta, l’argument ha de ser una funció de retorn',
  missing_member: 'No es pot trobar {{method}}',
  record_already_exists: 'El registre ja existeix',
  invalid_table: 'Cal passar un objecte de taula de Drizzle',
  invalid_output_entity: 'Cal passar una taula o vista de Drizzle',
  invalid_enum: 'Cal passar una enumeració de Drizzle',
  invalid_column_value: 'El valor de la columna no és vàlid',
});
