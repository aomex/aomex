import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ku-IQ */
export default I18n.satisfies(zh).define({
  wrong_type: 'بەها لە جۆری هەڵەیە',
  not_integer: '.\nبەها ژمارەیەکی تەواو نییە',
  single_flight_no_result: 'singleFlight encamê parvekirî nestand',
  atomic_keys_mismatch:
    'ژمارەی کلیلەکانی سکریپتی ئەتۆمی لەگەڵ ئەوەی نێردراو یەکناگرێتەوە، ڕاگەیەندراو {{expected}}، ڕاستەقینە {{actual}}',
  atomic_key_not_allowed:
    'سکریپتی ئەتۆمی قەدەغەی دەستگەیشتن بە کلیلی ڕانەگەیەندراو دەکات: {{key}}',
  atomic_num_keys_invalid:
    'numKeys ی سکریپتی ئەتۆمی دەبێت ژمارەیەکی تەواوی نائەرێنی بێت، وەرگیرا: {{numKeys}}',
  atomic_result_invalid: 'سکریپتی ئەتۆمی دەبێت دەقێک بگەڕێنێتەوە',
  atomic_flow_empty_steps: 'steps ی ڕەوتی ئەتۆمی ناتوانێت بەتاڵ بێت',
  atomic_flow_bad_key:
    'ئیندێکسی KEYS ی ڕەوتی ئەتۆمی نادروستە: {{key}} (numKeys={{numKeys}})',
  atomic_flow_bad_argv: 'ئیندێکسی ARGV ی ڕەوتی ئەتۆمی نادروستە: {{argv}}',
  atomic_flow_bad_ref: 'ناوی ref ی ڕەوتی ئەتۆمی نادروستە: {{ref}}',
  atomic_flow_missing_ref: 'ڕەوتی ئەتۆمی ref ێکی بەکارهێنا کە بەهاى پێنەدراوە: {{ref}}',
  atomic_flow_no_return: 'ڕەوتی ئەتۆمی return ی جێبەجێ نەکرد',
  atomic_flow_bad_number:
    'ڕەوتی ئەتۆمی بەهایەکی بینی کە ناتوانرێت وەک ژمارەیەکی کۆتایی بەکاربهێنرێت: {{value}}',
  atomic_flow_bad_px:
    'کاتی بەسەرچوونی ڕەوتی ئەتۆمی دەبێت ژمارەیەکی تەواوی ئەرێنی بە میلیچرکە بێت، وەرگیرا: {{px}}',
  atomic_flow_bad_rank:
    'پێرستی کۆمەڵەی ڕیزکراوی ڕەوتی ئەتۆمی دەبێت ژمارەیەکی تەواو بێت، وەرگیرا: {{rank}}',
  atomic_flow_empty_cond: 'مەرجی and/or ی ڕەوتی ئەتۆمی ناتوانێت بەتاڵ بێت',
  atomic_flow_duplicate_key: 'ناوی کلیلی ڕەوتی ئەتۆمی دووبارەیە: {{name}}',
  atomic_flow_unknown_key: 'ڕەوتی ئەتۆمی ناوی کلیلی ڕانەگەیەندراوی بەکارهێنا: {{name}}',
  atomic_flow_empty_key_name: 'ناوی کلیلی ڕەوتی ئەتۆمی ناتوانێت بەتاڵ بێت',
  atomic_key_missing: 'ڕەوتی ئەتۆمی کلیلەکەی نییە: {{name}}',
  atomic_flow_duplicate_argv: 'ناوی پارامیتەری ڕەوتی ئەتۆمی دووبارەیە: {{name}}',
  atomic_flow_unknown_argv:
    'ڕەوتی ئەتۆمی ناوی پارامیتەری ڕانەگەیەندراوی بەکارهێنا: {{name}}',
  atomic_flow_empty_argv_name: 'ناوی پارامیتەری ڕەوتی ئەتۆمی ناتوانێت بەتاڵ بێت',
  atomic_argv_missing: 'ڕەوتی ئەتۆمی پارامیتەرەکەی نییە: {{name}}',
});
