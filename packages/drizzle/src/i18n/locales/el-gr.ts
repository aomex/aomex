import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** el-GR */
export default I18n.satisfies(zh).define({
  missing_transaction: 'Λείπει η μέθοδος transaction από τον πελάτη',
  invalid_transaction_client: 'Η επανάκληση συναλλαγής έλαβε μη έγκυρο πελάτη',
  nested_transaction_unsupported:
    'Ο τρέχων πελάτης συναλλαγής δεν υποστηρίζει ένθετες συναλλαγές',
  root_only_inside_transaction:
    'Δεν είναι δυνατή η κλήση του {{method}} όσο είναι ενεργή μια συναλλαγή· η κλήση δεν θα μεταφερθεί στον πελάτη εκτός συναλλαγής',
  invalid_transaction_input:
    'Μέσα σε ανοιχτή συναλλαγή, το όρισμα πρέπει να είναι συνάρτηση επανάκλησης',
  missing_member: 'Δεν βρέθηκε το {{method}}',
  record_already_exists: 'Η εγγραφή υπάρχει ήδη',
  invalid_table: 'Πρέπει να δοθεί αντικείμενο πίνακα Drizzle',
  invalid_output_entity: 'Πρέπει να δοθεί πίνακας ή προβολή Drizzle',
  invalid_enum: 'Πρέπει να δοθεί απαρίθμηση Drizzle',
  invalid_column_value: 'Η τιμή της στήλης δεν είναι έγκυρη',
});
