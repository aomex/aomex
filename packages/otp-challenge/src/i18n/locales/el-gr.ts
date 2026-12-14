import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** el-gr */
export default I18n.satisfies(zh).define({
  empty_pepper: 'το pepper δεν μπορεί να είναι κενό',
  empty_destination: 'το destination δεν μπορεί να είναι κενό',
  invalid_ttl: 'το ttl πρέπει να είναι θετική διάρκεια, ελήφθη: {{ttl}}',
  invalid_cooldown: 'το cooldown πρέπει να είναι θετική διάρκεια, ελήφθη: {{cooldown}}',
  invalid_max_attempts:
    'το maxAttempts πρέπει να είναι θετικός ακέραιος, ελήφθη: {{maxAttempts}}',
  invalid_code_length:
    'το codeLength πρέπει να είναι ακέραιος από 4 έως 12, ελήφθη: {{codeLength}}',
});
