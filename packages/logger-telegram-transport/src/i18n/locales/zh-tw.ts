import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** 繁體中文（台灣） */
export default I18n.satisfies(zh).define({
  send_message_timed_out: 'Telegram 傳送訊息逾時',
  dedupe_more: '(還有 {{count}} 次)',
});
