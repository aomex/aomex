import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** da-DK */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klienten mangler metoden $transaction',
  invalid_transaction_client: 'Transaktionens callback modtog en ugyldig klient',
  nested_transaction_unsupported:
    'Den aktuelle transaktionsklient understøtter ikke indlejrede transaktioner',
  nested_transaction_array:
    'Array-formen kan ikke bruges i en allerede åben transaktion, brug et callback i stedet',
  root_only_inside_transaction:
    '{{method}} kan ikke kaldes, mens en transaktion er i gang; kaldet bliver ikke sendt videre til klienten uden for transaktionen',
  invalid_transaction_input:
    'I en allerede åben transaktion skal transaktionsargumentet være en callback-funktion',
  invalid_extends_result: '$extends skal returnere et klientobjekt',
  missing_member: 'Kan ikke finde {{method}}',
  record_already_exists: 'Posten findes allerede',
});
