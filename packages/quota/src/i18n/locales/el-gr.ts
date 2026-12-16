import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** el-gr */
export default I18n.satisfies(zh).define({
  empty_key: 'Το key δεν μπορεί να είναι κενό',
  invalid_limit: 'Το limit πρέπει να είναι θετικός ακέραιος, ελήφθη: {{limit}}',
  invalid_amount:
    'Το amount πρέπει να είναι θετικός ακέραιος που δεν υπερβαίνει το limit, ελήφθη: {{amount}}',
  invalid_window:
    'Το window.duration πρέπει να είναι θετική διάρκεια, ελήφθη: {{duration}}',
  invalid_time_zone:
    'Το window.timeZone δεν είναι έγκυρη ζώνη ώρας IANA, ελήφθη: {{timeZone}}',
  atomic_payload_invalid:
    'Το ατομικό σενάριο ποσόστωσης επέστρεψε αποτέλεσμα που δεν μπορεί να αναλυθεί',
});
