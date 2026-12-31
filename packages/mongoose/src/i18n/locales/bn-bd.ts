import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bn-BD */
export default I18n.satisfies(zh).define({
  validator: {
    decimal128: {
      must_be_decimal128: '{{label}} Decimal128 টাইপের হতে হবে',
      not_in_range: '{{label}} অনুমোদিত মান পরিসীমা অতিক্রম করে',
    },
    objectId: {
      must_be_objectId: '{{label}} টাইপের ObjectId হতে হবে',
    },
  },
  mongoose: {
    unsupported_field: 'ফিল্ড {{field}} সমর্থিত নয়',
    decimal_not_decimal128: '{{label}} ক্ষতি ছাড়া Decimal128-এ রূপান্তর করা যায় না',
  },
  invalid_model: 'defineMongooseModel দিয়ে তৈরি মডেল দিতে হবে',
  plain_object_requires_model: 'সাধারণ অবজেক্টের জন্য মডেল দিতে হবে',
  record_already_exists: 'রেকর্ড ইতিমধ্যে আছে',
  index: {
    help_summary: 'MongoDB ইনডেক্স সিঙ্ক করুন',
    load_models: 'মডেল ফাইল লোড করুন',
    diff: 'সিঙ্কযোগ্য ইনডেক্স পরীক্ষা করুন',
    no_pending: 'সিঙ্ক করার মতো কোনো ইনডেক্স নেই',
    select_message: 'সিঙ্ক করার ইনডেক্স নির্বাচন করুন',
    select_hint: '↑↓ সরান · Space একক/একাধিক নির্বাচন · a সব নির্বাচন · Enter জমা দিন',
    confirm: 'নির্বাচিত {{count}}টি ইনডেক্স সিঙ্ক করবেন? নিশ্চিত করতে y, বাতিল করতে n চাপুন',
    cancelled: 'সিঙ্ক বাতিল করা হয়েছে',
    nothing_selected: 'কোনো ইনডেক্স নির্বাচন করা হয়নি',
    add: 'যোগ করুন',
    drop: 'মুছুন',
    not_connected: 'MongoDB সংযুক্ত নয়; আগে সংযোগ করুন',
    not_tty: 'এই কমান্ড ইন্টারঅ্যাক্টিভ টার্মিনালে চালান',
    drop_task: '{{model}}-এর ইনডেক্স {{name}} মুছুন',
    create_task: '{{model}}-এর ইনডেক্স {{name}} যোগ করুন',
  },
});
