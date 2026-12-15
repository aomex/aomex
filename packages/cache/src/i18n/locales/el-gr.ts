import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** el-GR */
export default I18n.satisfies(zh).define({
  wrong_type: 'Η τιμή είναι εσφαλμένου τύπου',
  not_integer: 'η τιμή δεν είναι ακέραιος',
  single_flight_no_result: 'Το singleFlight δεν έλαβε κοινόχρηστο αποτέλεσμα',
  atomic_keys_mismatch:
    'Το πλήθος κλειδιών που δήλωσε το ατομικό σενάριο δεν ταιριάζει με το δοθέν, δηλωμένα {{expected}}, πραγματικά {{actual}}',
  atomic_key_not_allowed:
    'Το ατομικό σενάριο απαγορεύει την πρόσβαση σε κλειδί που δεν δηλώθηκε: {{key}}',
  atomic_num_keys_invalid:
    'Το numKeys του ατομικού σεναρίου πρέπει να είναι μη αρνητικός ακέραιος, ελήφθη: {{numKeys}}',
  atomic_result_invalid: 'Το ατομικό σενάριο πρέπει να επιστρέψει συμβολοσειρά',
  atomic_flow_empty_steps: 'Τα steps της ατομικής ροής δεν μπορούν να είναι κενά',
  atomic_flow_bad_key:
    'Ο δείκτης KEYS της ατομικής ροής δεν είναι έγκυρος: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'Ο δείκτης ARGV της ατομικής ροής δεν είναι έγκυρος: {{argv}}',
  atomic_flow_bad_ref: 'Το όνομα ref της ατομικής ροής δεν είναι έγκυρο: {{ref}}',
  atomic_flow_missing_ref: 'Η ατομική ροή χρησιμοποίησε ref χωρίς τιμή: {{ref}}',
  atomic_flow_no_return: 'Η ατομική ροή δεν εκτέλεσε return',
  atomic_flow_bad_number:
    'Η ατομική ροή συνάντησε τιμή που δεν μπορεί να χρησιμοποιηθεί ως πεπερασμένος αριθμός: {{value}}',
  atomic_flow_bad_px:
    'Ο χρόνος λήξης της ατομικής ροής πρέπει να είναι θετικός ακέραιος σε χιλιοστά του δευτερολέπτου, ελήφθη: {{px}}',
  atomic_flow_bad_rank:
    'Ο δείκτης του ταξινομημένου συνόλου της ατομικής ροής πρέπει να είναι ακέραιος, ελήφθη: {{rank}}',
  atomic_flow_empty_cond: 'Η συνθήκη and/or της ατομικής ροής δεν μπορεί να είναι κενή',
  atomic_flow_duplicate_key:
    'Το όνομα κλειδιού της ατομικής ροής επαναλαμβάνεται: {{name}}',
  atomic_flow_unknown_key: 'Η ατομική ροή χρησιμοποίησε αδήλωτο όνομα κλειδιού: {{name}}',
  atomic_flow_empty_key_name:
    'Το όνομα κλειδιού της ατομικής ροής δεν μπορεί να είναι κενό',
  atomic_key_missing: 'Στην ατομική ροή λείπει το κλειδί: {{name}}',
  atomic_flow_duplicate_argv:
    'Το όνομα παραμέτρου της ατομικής ροής επαναλαμβάνεται: {{name}}',
  atomic_flow_unknown_argv:
    'Η ατομική ροή χρησιμοποίησε αδήλωτο όνομα παραμέτρου: {{name}}',
  atomic_flow_empty_argv_name:
    'Το όνομα παραμέτρου της ατομικής ροής δεν μπορεί να είναι κενό',
  atomic_argv_missing: 'Στην ατομική ροή λείπει η παράμετρος: {{name}}',
});
