import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ne-NP */
export default I18n.satisfies(zh).define({
  missing_transaction: 'क्लाइन्टमा $transaction विधि छैन',
  invalid_transaction_client: 'कारोबार कलब्याकले अवैध क्लाइन्ट पायो',
  nested_transaction_unsupported: 'हालको कारोबार क्लाइन्टले गुँडिएका कारोबारहरू समर्थन गर्दैन',
  nested_transaction_array: 'खुलेको कारोबारभित्र एरे रूप प्रयोग गर्न मिल्दैन, कलब्याक प्रयोग गर्नुहोस्',
  root_only_inside_transaction:
    'कारोबार चलिरहेको बेला {{method}} बोलाउन मिल्दैन; यो कल कारोबारबाहिरको क्लाइन्टमा जाँदैन',
  invalid_transaction_input: 'खुलेको कारोबारभित्र कारोबार तर्क कलब्याक फलन हुनुपर्छ',
  invalid_extends_result: '$extends ले क्लाइन्ट वस्तु फर्काउनुपर्छ',
  missing_member: '{{method}} फेला परेन',
  record_already_exists: 'रेकर्ड पहिले नै अवस्थित छ',
});
