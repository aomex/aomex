import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** de-DE */
export default I18n.satisfies(zh).define({
  send_message_timed_out: 'Telegram Zeitüberschreitung beim Senden der Nachricht',
  dedupe_more: '(noch {{count}} Mal)',
});
