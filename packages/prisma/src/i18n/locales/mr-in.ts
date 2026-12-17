import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** mr-IN */
export default I18n.satisfies(zh).define({
  missing_transaction: 'क्लायंटमध्ये $transaction पद्धत नाही',
  invalid_transaction_client: 'व्यवहार कॉलबॅकला अवैध क्लायंट मिळाला',
  nested_transaction_unsupported: 'सध्याचा व्यवहार क्लायंट नेस्टेड व्यवहारांना समर्थन देत नाही',
  nested_transaction_array: 'आधीच उघडलेल्या व्यवहारात अ‍ॅरे रूप वापरता येत नाही, कॉलबॅक वापरा',
  root_only_inside_transaction:
    'व्यवहार सुरू असताना {{method}} कॉल करता येत नाही; ही कॉल व्यवहाराबाहेरील क्लायंटकडे जाणार नाही',
  invalid_transaction_input:
    'आधीच उघडलेल्या व्यवहारात व्यवहार अर्ग्युमेंट कॉलबॅक फंक्शन असणे आवश्यक आहे',
  invalid_extends_result: '$extends ने क्लायंट ऑब्जेक्ट परत करणे आवश्यक आहे',
  missing_member: '{{method}} सापडले नाही',
  record_already_exists: 'रेकॉर्ड आधीपासून अस्तित्वात आहे',
});
