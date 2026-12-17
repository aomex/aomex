import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** el-GR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Ο πελάτης δεν διαθέτει τη μέθοδο $transaction',
  invalid_transaction_client: 'Η επιστροφή κλήσης της συναλλαγής έλαβε μη έγκυρο πελάτη',
  nested_transaction_unsupported:
    'Ο τρέχων πελάτης συναλλαγής δεν υποστηρίζει ένθετες συναλλαγές',
  nested_transaction_array:
    'Η μορφή πίνακα δεν μπορεί να χρησιμοποιηθεί σε μια ήδη ανοιχτή συναλλαγή, χρησιμοποιήστε επιστροφή κλήσης',
  root_only_inside_transaction:
    'Δεν είναι δυνατή η κλήση της {{method}} ενώ εκτελείται συναλλαγή· η κλήση δεν θα μεταφερθεί στον πελάτη εκτός συναλλαγής',
  invalid_transaction_input:
    'Σε μια ήδη ανοιχτή συναλλαγή, το όρισμα της συναλλαγής πρέπει να είναι συνάρτηση επιστροφής κλήσης',
  invalid_extends_result: 'Η $extends πρέπει να επιστρέφει αντικείμενο πελάτη',
  missing_member: 'Δεν βρέθηκε η {{method}}',
  record_already_exists: 'Η εγγραφή υπάρχει ήδη',
});
