import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mr-IN */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} दशांश128 प्रकारातील असणे आवश्यक आहे',
      not_in_range: '{{label}} अनुमत मूल्य श्रेणी ओलांडते',
    },
    objectId: {
      must_be_objectId: '{{label}} ObjectId प्रकारातील असणे आवश्यक आहे',
    },
  },
  mongoose: {
    unsupported_field: 'फील्ड {{field}} समर्थित नाही',
    decimal_not_decimal128:
      '{{label}} ला नुकसान न होता Decimal128 मध्ये रूपांतरित करता येत नाही',
  },
  invalid_model: 'defineMongooseModel ने तयार केलेले मॉडेल पाठवणे आवश्यक आहे',
  plain_object_requires_model: 'साध्या ऑब्जेक्टसाठी मॉडेल पाठवणे आवश्यक आहे',
  record_already_exists: 'रेकॉर्ड आधीपासून अस्तित्वात आहे',
  index: {
    help_summary: 'MongoDB निर्देशांक सिंक करा',
    load_models: 'मॉडेल फाइल्स लोड करा',
    diff: 'सिंक करावयाचे निर्देशांक तपासा',
    no_pending: 'सिंक करण्यासाठी निर्देशांक नाहीत',
    select_message: 'सिंक करण्यासाठी निर्देशांक निवडा',
    select_hint: '↑↓ हलवा · Space एक/अनेक निवड · a सर्व निवडा · Enter सबमिट करा',
    confirm: 'निवडलेले {{count}} निर्देशांक सिंक करायचे? पुष्टीसाठी y, रद्द करण्यासाठी n दाबा',
    cancelled: 'सिंक रद्द केले',
    nothing_selected: 'कोणताही निर्देशांक निवडलेला नाही',
    add: 'जोडा',
    drop: 'हटवा',
    not_connected: 'MongoDB जोडलेले नाही; आधी जोडा',
    not_tty: 'ही कमांड इंटरॅक्टिव्ह टर्मिनलमध्ये चालवा',
    drop_task: '{{model}} चा निर्देशांक {{name}} हटवा',
    create_task: '{{model}} चा निर्देशांक {{name}} जोडा',
  },
});
