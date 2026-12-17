import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** km-KH */
export default I18n.satisfies(zh).define({
  missing_transaction: 'អតិថិជនខ្វះវិធីសាស្ត្រ $transaction',
  invalid_transaction_client: 'កាលបាក់នៃប្រតិបត្តិការបានទទួលអតិថិជនមិនត្រឹមត្រូវ',
  nested_transaction_unsupported: 'អតិថិជនប្រតិបត្តិការបច្ចុប្បន្នមិនគាំទ្រប្រតិបត្តិការជាប់គ្នា',
  nested_transaction_array: 'មិនអាចប្រើទម្រង់អារេក្នុងប្រតិបត្តិការដែលបានបើករួចហើយទេ សូមប្រើកាលបាក់',
  root_only_inside_transaction:
    'មិនអាចហៅ {{method}} នៅពេលប្រតិបត្តិការកំពុងដំណើរការ។ ការហៅនេះនឹងមិនប្ដូរទៅអតិថិជនក្រៅប្រតិបត្តិការទេ',
  invalid_transaction_input:
    'ក្នុងប្រតិបត្តិការដែលបានបើករួចហើយ អាគុយម៉ង់ប្រតិបត្តិការត្រូវតែជាអនុគមន៍កាលបាក់',
  invalid_extends_result: '$extends ត្រូវតែត្រឡប់វត្ថុអតិថិជន',
  missing_member: 'រកមិនឃើញ {{method}}',
  record_already_exists: 'កំណត់ត្រាមានរួចហើយ',
});
