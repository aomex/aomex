import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hr-HR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Klijentu nedostaje metoda $transaction',
  invalid_transaction_client: 'Povratni poziv transakcije primio je nevažeći klijent',
  nested_transaction_unsupported:
    'Trenutačni klijent transakcije ne podržava ugniježđene transakcije',
  nested_transaction_array:
    'U već otvorenoj transakciji ne može se koristiti oblik polja, upotrijebite povratni poziv',
  root_only_inside_transaction:
    'Nije moguće pozvati {{method}} dok je transakcija u tijeku; ovaj poziv neće biti preusmjeren na klijent izvan transakcije',
  invalid_transaction_input:
    'U već otvorenoj transakciji argument transakcije mora biti funkcija povratnog poziva',
  invalid_extends_result: '$extends mora vratiti objekt klijenta',
  missing_member: 'Nije pronađen {{method}}',
  record_already_exists: 'Zapis već postoji',
});
