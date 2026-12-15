import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** el-gr */
export default I18n.satisfies(zh).define({
  empty_key: 'το key δεν μπορεί να είναι κενό',
  invalid_limit: 'το limit πρέπει να είναι θετικός ακέραιος, ελήφθη: {{limit}}',
  invalid_window:
    'το window.duration πρέπει να είναι θετική διάρκεια, ελήφθη: {{duration}}',
  invalid_lockout: 'το lockout πρέπει να είναι θετική διάρκεια, ελήφθη: {{lockout}}',
  invalid_window_mode: 'το window.mode πρέπει να είναι fixed ή sliding, ελήφθη: {{mode}}',
  atomic_payload_invalid:
    'Το ατομικό σενάριο περιορισμού προσπαθειών επέστρεψε αποτέλεσμα που δεν αναλύεται',
});
