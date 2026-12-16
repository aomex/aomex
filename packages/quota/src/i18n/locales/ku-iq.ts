import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ku-iq */
export default I18n.satisfies(zh).define({
  empty_key: 'key نابێت بەتاڵ بێت',
  invalid_limit: 'limit دەبێت ژمارەیەکی تەواوی ئەرێنی بێت، وەرگیراو: {{limit}}',
  invalid_amount:
    'amount دەبێت ژمارەیەکی تەواوی ئەرێنی بێت کە لە limit زیاتر نەبێت، وەرگیراو: {{amount}}',
  invalid_window: 'window.duration دەبێت ماوەیەکی ئەرێنی بێت، وەرگیراو: {{duration}}',
  invalid_time_zone:
    'window.timeZone ناوچەی کاتی IANA ی دروست نییە، وەرگیراو: {{timeZone}}',
  atomic_payload_invalid:
    'سکریپتی ئەتۆمیی کۆتا ئەنجامێکی گەڕاندەوە کە ناتوانرێت شی بکرێتەوە',
});
