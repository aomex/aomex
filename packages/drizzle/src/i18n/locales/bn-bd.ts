import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bn-BD */
export default I18n.satisfies(zh).define({
  missing_transaction: 'ক্লায়েন্টে transaction মেথড নেই',
  invalid_transaction_client: 'ট্রানজ্যাকশন কলব্যাক অবৈধ ক্লায়েন্ট পেয়েছে',
  nested_transaction_unsupported:
    'বর্তমান ট্রানজ্যাকশন ক্লায়েন্ট নেস্টেড ট্রানজ্যাকশন সমর্থন করে না',
  root_only_inside_transaction:
    'ট্রানজ্যাকশন চলাকালে {{method}} কল করা যায় না; এই কল ট্রানজ্যাকশনের বাইরের ক্লায়েন্টে যাবে না',
  invalid_transaction_input: 'খোলা ট্রানজ্যাকশনে আর্গুমেন্ট অবশ্যই কলব্যাক ফাংশন হতে হবে',
  missing_member: '{{method}} পাওয়া যায়নি',
  record_already_exists: 'রেকর্ড ইতিমধ্যে আছে',
  invalid_table: 'Drizzle টেবিল অবজেক্ট দিতে হবে',
  invalid_output_entity: 'Drizzle টেবিল বা ভিউ দিতে হবে',
  invalid_enum: 'Drizzle এনাম দিতে হবে',
  invalid_column_value: 'কলামের মান অবৈধ',
});
