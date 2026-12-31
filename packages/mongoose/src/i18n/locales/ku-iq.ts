import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ku-IQ */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} دەبێت لە جۆری Decimal128 بێت',
      not_in_range: '{{label}} مەودای بەهای ڕێگەپێدراو تێدەپەڕێنێت',
    },
    objectId: {
      must_be_objectId: '{{label}} دەبێت لە جۆری ObjectId بێت',
    },
  },
  mongoose: {
    unsupported_field: 'خانەی {{field}} پشتگیری ناکرێت',
    decimal_not_decimal128: '{{label}} ناتوانرێت بەبێ لەدەستدان بگۆڕدرێت بۆ Decimal128',
  },
  invalid_model: 'پێویستە مۆدێلێک بنێردرێت کە بە defineMongooseModel دروست کرابێت',
  plain_object_requires_model: 'پێویستە بۆ ئۆبجێکتی ئاسایی مۆدێل بنێردرێت',
  record_already_exists: 'تۆمار پێشتر هەیە',
  index: {
    help_summary: 'هاوکاتکردنی ئیندێکسەکانی MongoDB',
    load_models: 'بارکردنی فایلەکانی مۆدێل',
    diff: 'پشکنینی ئیندێکسە پێویستەکان بۆ هاوکاتکردن',
    no_pending: 'هیچ ئیندێکسێک بۆ هاوکاتکردن نییە',
    select_message: 'ئیندێکسەکان بۆ هاوکاتکردن هەڵبژێرە',
    select_hint: '↑↓ جوڵان · Space هەڵبژاردنی تاک/فرە · a هەڵبژاردنی هەموو · Enter ناردن',
    confirm:
      '{{count}} ئیندێکسی هەڵبژێردراو هاوکات بکرێن؟ y بۆ پشتڕاستکردنەوە، n بۆ هەڵوەشاندنەوە',
    cancelled: 'هاوکاتکردن هەڵوەشایەوە',
    nothing_selected: 'هیچ ئیندێکسێک هەڵنەبژێردراوە',
    add: 'زیادکردن',
    drop: 'سڕینەوە',
    not_connected: 'MongoDB پەیوەست نییە؛ سەرەتا پەیوەست بە',
    not_tty: 'ئەم فرمانە لە تێرمیناڵی کارلێککەردا جێبەجێ بکە',
    drop_task: 'سڕینەوەی ئیندێکسی {{name}} ی {{model}}',
    create_task: 'زیادکردنی ئیندێکسی {{name}} ی {{model}}',
  },
});
