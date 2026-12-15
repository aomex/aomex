import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ku-iq */
export default I18n.satisfies(zh).define({
  empty_key: 'key نابێت بەتاڵ بێت',
  invalid_limit: 'limit دەبێت ژمارەیەکی تەواوی ئەرێنی بێت، وەرگیرا: {{limit}}',
  invalid_window: 'window.duration دەبێت ماوەیەکی ئەرێنی بێت، وەرگیرا: {{duration}}',
  invalid_lockout: 'lockout دەبێت ماوەیەکی ئەرێنی بێت، وەرگیرا: {{lockout}}',
  invalid_window_mode: 'window.mode دەبێت fixed یان sliding بێت، وەرگیرا: {{mode}}',
  atomic_payload_invalid:
    'سکریپتی ئەتۆمی سنووردارکردنی هەوڵەکان ئەنجامێکی گەڕاندەوە کە شیکردنەوەی ناکرێت',
});
