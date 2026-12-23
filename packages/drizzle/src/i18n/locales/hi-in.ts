import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** hi-IN */
export default I18n.satisfies(zh).define({
  missing_transaction: 'क्लाइंट में transaction मेथड नहीं है',
  invalid_transaction_client: 'ट्रांज़ैक्शन कॉलबैक को अमान्य क्लाइंट मिला',
  nested_transaction_unsupported: 'वर्तमान ट्रांज़ैक्शन क्लाइंट नेस्टेड ट्रांज़ैक्शन का समर्थन नहीं करता',
  root_only_inside_transaction:
    'ट्रांज़ैक्शन चलते समय {{method}} नहीं बुलाया जा सकता; यह कॉल ट्रांज़ैक्शन के बाहर वाले क्लाइंट पर नहीं जाएगी',
  invalid_transaction_input: 'खुले ट्रांज़ैक्शन में आर्ग्यूमेंट कॉलबैक फ़ंक्शन होना चाहिए',
  missing_member: '{{method}} नहीं मिला',
  record_already_exists: 'रिकॉर्ड पहले से मौजूद है',
  invalid_table: 'Drizzle टेबल ऑब्जेक्ट देना आवश्यक है',
  invalid_output_entity: 'Drizzle टेबल या व्यू देना आवश्यक है',
  invalid_enum: 'Drizzle एनम देना आवश्यक है',
  invalid_column_value: 'कॉलम मान अमान्य है',
});
