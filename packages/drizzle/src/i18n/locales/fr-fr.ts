import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fr-FR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Il manque la méthode transaction au client',
  invalid_transaction_client: 'Le rappel de transaction a reçu un client non valide',
  nested_transaction_unsupported:
    'Le client de transaction actuel ne prend pas en charge les transactions imbriquées',
  root_only_inside_transaction:
    'Impossible d’appeler {{method}} pendant une transaction ; cet appel ne sera pas redirigé vers le client hors transaction',
  invalid_transaction_input:
    'Dans une transaction déjà ouverte, l’argument de transaction doit être une fonction de rappel',
  missing_member: 'Impossible de trouver {{method}}',
  record_already_exists: 'L’enregistrement existe déjà',
  invalid_table: 'Un objet table Drizzle doit être fourni',
  invalid_output_entity: 'Une table ou une vue Drizzle doit être fournie',
  invalid_enum: 'Une énumération Drizzle doit être fournie',
  invalid_column_value: 'La valeur de la colonne est invalide',
});
