import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** sv-SE */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klienten saknar metoden $transaction',
  invalid_transaction_client: 'Transaktionens återanrop tog emot en ogiltig klient',
  nested_transaction_unsupported:
    'Den aktuella transaktionsklienten stöder inte nästlade transaktioner',
  nested_transaction_array:
    'Arrayformen kan inte användas i en redan öppen transaktion, använd ett återanrop',
  root_only_inside_transaction:
    '{{method}} kan inte anropas medan en transaktion pågår; anropet kommer inte att styras om till klienten utanför transaktionen',
  invalid_transaction_input:
    'I en redan öppen transaktion måste transaktionsargumentet vara en återanropsfunktion',
  invalid_extends_result: '$extends måste returnera ett klientobjekt',
  missing_member: 'Hittar inte {{method}}',
  record_already_exists: 'Posten finns redan',
});
