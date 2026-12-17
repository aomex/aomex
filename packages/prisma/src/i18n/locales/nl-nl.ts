import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** nl-NL */
export default I18n.satisfies(zh).define({
  missing_transaction: 'De client mist de methode $transaction',
  invalid_transaction_client: 'De transactiecallback ontving een ongeldige client',
  nested_transaction_unsupported:
    'De huidige transactieclient ondersteunt geen geneste transacties',
  nested_transaction_array:
    'De arrayvorm kan niet worden gebruikt in een al geopende transactie, gebruik een callback',
  root_only_inside_transaction:
    '{{method}} kan niet worden aangeroepen terwijl een transactie loopt; deze aanroep wordt niet doorgestuurd naar de client buiten de transactie',
  invalid_transaction_input:
    'In een al geopende transactie moet het transactieargument een callbackfunctie zijn',
  invalid_extends_result: '$extends moet een clientobject teruggeven',
  missing_member: '{{method}} is niet gevonden',
  record_already_exists: 'Het record bestaat al',
});
