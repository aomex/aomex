import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** el-GR */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: 'Το {{label}} πρέπει να είναι τύπου Decimal128',
      not_in_range: 'Το {{label}} υπερβαίνει το επιτρεπόμενο εύρος τιμών',
    },
    objectId: {
      must_be_objectId: 'Το {{label}} πρέπει να είναι τύπου ObjectId',
    },
  },
  mongoose: {
    unsupported_field: 'Το πεδίο {{field}} δεν υποστηρίζεται',
    decimal_not_decimal128:
      'Το {{label}} δεν μπορεί να μετατραπεί σε Decimal128 χωρίς απώλεια',
  },
  invalid_model: 'Πρέπει να δοθεί μοντέλο που δημιουργήθηκε με το defineMongooseModel',
  plain_object_requires_model: 'Τα απλά αντικείμενα πρέπει να λάβουν μοντέλο',
  record_already_exists: 'Η εγγραφή υπάρχει ήδη',
  index: {
    help_summary: 'Συγχρονισμός ευρετηρίων MongoDB',
    load_models: 'Φόρτωση αρχείων μοντέλων',
    diff: 'Έλεγχος ευρετηρίων προς συγχρονισμό',
    no_pending: 'Δεν υπάρχουν ευρετήρια προς συγχρονισμό',
    select_message: 'Επιλέξτε ευρετήρια προς συγχρονισμό',
    select_hint:
      '↑↓ μετακίνηση · Διάστημα μονή/πολλαπλή επιλογή · a επιλογή όλων · Enter υποβολή',
    confirm:
      'Να συγχρονιστούν τα {{count}} επιλεγμένα ευρετήρια; y για επιβεβαίωση, n για ακύρωση',
    cancelled: 'Ο συγχρονισμός ακυρώθηκε',
    nothing_selected: 'Δεν επιλέχθηκε κανένα ευρετήριο',
    add: 'Προσθήκη',
    drop: 'Διαγραφή',
    not_connected: 'Το MongoDB δεν είναι συνδεδεμένο· συνδεθείτε πρώτα',
    not_tty: 'Εκτελέστε αυτή την εντολή σε διαδραστικό τερματικό',
    drop_task: 'Διαγραφή ευρετηρίου {{name}} του {{model}}',
    create_task: 'Προσθήκη ευρετηρίου {{name}} του {{model}}',
  },
});
