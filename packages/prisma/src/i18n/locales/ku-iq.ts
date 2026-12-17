import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ku-IQ */
export default I18n.satisfies(zh).define({
  missing_transaction: 'کلایەنت میثۆدی $transactionی نییە',
  invalid_transaction_client: 'بانگکردنەوەی مامەڵە کلایەنتێکی نادروستی وەرگرت',
  nested_transaction_unsupported:
    'کلایەنتی مامەڵەی ئێستا پشتگیری لە مامەڵەی ناوکراو ناکات',
  nested_transaction_array:
    'لە مامەڵەیەکی پێشتر کراوەدا ناتوانرێت شێوەی ئەڕەی بەکاربهێنرێت، بانگکردنەوە بەکاربهێنە',
  root_only_inside_transaction:
    'لە کاتی مامەڵەدا ناتوانرێت {{method}} بانگ بکرێت، ئەم بانگکردنە ناچێتە سەر کلایەنتی دەرەوەی مامەڵە',
  invalid_transaction_input:
    'لە مامەڵەیەکی پێشتر کراوەدا، ئارگومێنتی مامەڵە دەبێت فەنکشنی بانگکردنەوە بێت',
  invalid_extends_result: '$extends دەبێت ئۆبجێکتی کلایەنت بگەڕێنێتەوە',
  missing_member: '{{method}} نەدۆزرایەوە',
  record_already_exists: 'تۆمار پێشتر هەیە',
});
