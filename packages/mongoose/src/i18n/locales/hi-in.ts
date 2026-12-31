import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hi-IN */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} दशमलव128 प्रकार का होना चाहिए',
      not_in_range: '{{label}} अनुमत मान सीमा से अधिक है',
    },
    objectId: {
      must_be_objectId: '{{label}} ऑब्जेक्टआईडी प्रकार का होना चाहिए',
    },
  },
  mongoose: {
    unsupported_field: 'फ़ील्ड {{field}} समर्थित नहीं है',
    decimal_not_decimal128: '{{label}} को बिना हानि के Decimal128 में नहीं बदला जा सकता',
  },
  invalid_model: 'defineMongooseModel से बनाया गया मॉडल देना आवश्यक है',
  plain_object_requires_model: 'साधारण ऑब्जेक्ट के लिए मॉडल देना आवश्यक है',
  record_already_exists: 'रिकॉर्ड पहले से मौजूद है',
  index: {
    help_summary: 'MongoDB इंडेक्स सिंक करें',
    load_models: 'मॉडल फ़ाइलें लोड करें',
    diff: 'सिंक होने वाले इंडेक्स जाँचें',
    no_pending: 'सिंक करने के लिए कोई इंडेक्स नहीं है',
    select_message: 'सिंक करने के लिए इंडेक्स चुनें',
    select_hint: '↑↓ ले जाएँ · Space एक/एकाधिक चयन · a सभी चुनें · Enter जमा करें',
    confirm: 'चयनित {{count}} इंडेक्स सिंक करें? पुष्टि के लिए y, रद्द के लिए n दबाएँ',
    cancelled: 'सिंक रद्द किया गया',
    nothing_selected: 'कोई इंडेक्स नहीं चुना गया',
    add: 'जोड़ें',
    drop: 'हटाएँ',
    not_connected: 'MongoDB कनेक्ट नहीं है; पहले कनेक्ट करें',
    not_tty: 'इस कमांड को इंटरैक्टिव टर्मिनल में चलाएँ',
    drop_task: '{{model}} का इंडेक्स {{name}} हटाएँ',
    create_task: '{{model}} का इंडेक्स {{name}} जोड़ें',
  },
});
