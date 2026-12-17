import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bn-BD */
export default I18n.satisfies(zh).define({
  missing_transaction: 'ক্লায়েন্টে $transaction মেথড নেই',
  invalid_transaction_client: 'ট্রানজ্যাকশন কলব্যাক একটি অবৈধ ক্লায়েন্ট পেয়েছে',
  nested_transaction_unsupported:
    'বর্তমান ট্রানজ্যাকশন ক্লায়েন্ট নেস্টেড ট্রানজ্যাকশন সমর্থন করে না',
  nested_transaction_array:
    'ইতিমধ্যে খোলা ট্রানজ্যাকশনে অ্যারে ফর্ম ব্যবহার করা যাবে না, কলব্যাক ব্যবহার করুন',
  root_only_inside_transaction:
    'ট্রানজ্যাকশন চলাকালীন {{method}} কল করা যাবে না, এই কল ট্রানজ্যাকশনের বাইরের ক্লায়েন্টে যাবে না',
  invalid_transaction_input:
    'ইতিমধ্যে খোলা ট্রানজ্যাকশনে ট্রানজ্যাকশন আর্গুমেন্ট একটি কলব্যাক ফাংশন হতে হবে',
  invalid_extends_result: '$extends অবশ্যই একটি ক্লায়েন্ট অবজেক্ট ফেরত দেবে',
  missing_member: '{{method}} পাওয়া যায়নি',
  record_already_exists: 'রেকর্ড ইতিমধ্যে বিদ্যমান',
});
