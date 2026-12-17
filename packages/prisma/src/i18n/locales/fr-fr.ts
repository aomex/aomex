import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** fr-FR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Il manque la méthode $transaction au client',
  invalid_transaction_client: 'Le rappel de transaction a reçu un client non valide',
  nested_transaction_unsupported:
    'Le client de transaction actuel ne prend pas en charge les transactions imbriquées',
  nested_transaction_array:
    'La forme tableau ne peut pas être utilisée dans une transaction déjà ouverte, utilisez un rappel',
  root_only_inside_transaction:
    'Impossible d’appeler {{method}} pendant une transaction ; cet appel ne sera pas redirigé vers le client hors transaction',
  invalid_transaction_input:
    'Dans une transaction déjà ouverte, l’argument de transaction doit être une fonction de rappel',
  invalid_extends_result: '$extends doit renvoyer un objet client',
  missing_member: 'Impossible de trouver {{method}}',
  record_already_exists: 'L’enregistrement existe déjà',
});
