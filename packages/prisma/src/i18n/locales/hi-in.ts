import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hi-IN */
export default I18n.satisfies(zh).define({
  missing_transaction: 'क्लाइंट में $transaction विधि नहीं है',
  invalid_transaction_client: 'ट्रांज़ैक्शन कॉलबैक को अमान्य क्लाइंट मिला',
  nested_transaction_unsupported: 'वर्तमान ट्रांज़ैक्शन क्लाइंट नेस्टेड ट्रांज़ैक्शन का समर्थन नहीं करता',
  nested_transaction_array:
    'पहले से खुले ट्रांज़ैक्शन में ऐरे रूप का उपयोग नहीं किया जा सकता, कॉलबैक का उपयोग करें',
  root_only_inside_transaction:
    'ट्रांज़ैक्शन चलने के दौरान {{method}} नहीं बुलाया जा सकता; यह कॉल ट्रांज़ैक्शन के बाहर के क्लाइंट पर नहीं जाएगी',
  invalid_transaction_input: 'पहले से खुले ट्रांज़ैक्शन में ट्रांज़ैक्शन तर्क कॉलबैक फ़ंक्शन होना चाहिए',
  invalid_extends_result: '$extends को क्लाइंट ऑब्जेक्ट लौटाना होगा',
  missing_member: '{{method}} नहीं मिला',
  record_already_exists: 'रिकॉर्ड पहले से मौजूद है',
});
