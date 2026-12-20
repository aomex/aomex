import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** bn-BD */
export default I18n.satisfies(zh).define({
  eject: 'নির্ধারিত কাজের তালিকা রপ্তানি করুন',
  start: 'একটি নির্ধারিত কাজ শুরু করুন',
  stop: 'নির্ধারিত কাজ বন্ধ করুন',
  stats: 'নির্ধারিত কার্য সম্পাদনের স্থিতি পরীক্ষা করুন',
  not_started: 'নির্ধারিত কাজটি শুরু হয়নি, পোর্ট: {{port}}',
  invalid_cron_time: 'নির্ধারিত কাজ {{command}} এর ক্রন অভিব্যক্তি অবৈধ: {{time}}',
  invalid_port:
    'নির্ধারিত কাজগুলো একটি অবৈধ সার্ভিস পোর্ট ব্যবহার করেছে: {{port}} (বৈধ পরিসর: 1-65535)',
  invalid_stuck_timeout:
    'নির্ধারিত কাজ {{command}} এর আটকে যাওয়ার সময়সীমা অকার্যকর: {{timeout}} (০-এর বেশি হতে হবে)',
  invalid_max_old_space_size:
    'নির্ধারিত কাজ {{command}} এর maxOldSpaceSize অকার্যকর: {{size}} (০-এর বেশি পূর্ণসংখ্যা হতে হবে, একক MiB)',
  invalid_max_old_space_size_percentage:
    'নির্ধারিত কাজ {{command}} এর maxOldSpaceSize অকার্যকর: {{size}} (শতাংশ ০-এর বেশি এবং ১০০-এর বেশি হতে পারবে না, যেমন ২০%)',
  invalid_uv_threadpool_size:
    "নির্ধারিত কাজ {{command}} এর uvThreadpoolSize অকার্যকর: {{size}} (১ থেকে ১০২৪ পর্যন্ত পূর্ণসংখ্যা হতে হবে, অথবা 'system')",
  invalid_v8_pool_size:
    "নির্ধারিত কাজ {{command}} এর v8PoolSize অকার্যকর: {{size}} (১ থেকে ১৬ পর্যন্ত পূর্ণসংখ্যা হতে হবে, অথবা 'system')",
  invalid_malloc_arena_max:
    "নির্ধারিত কাজ {{command}} এর mallocArenaMax অকার্যকর: {{size}} (০-এর বেশি পূর্ণসংখ্যা হতে হবে, অথবা 'system')",
  task_not_exited:
    'নির্ধারিত কাজ {{command}} স্বাভাবিকভাবে বন্ধ হয়নি এবং জোরপূর্বক বন্ধ করা হয়েছে',
  task_stuck_timeout:
    'নির্ধারিত কাজ {{command}} {{timeout}} এর বেশি সময় ধরে আটকে থাকায় জোরপূর্বক বন্ধ করা হয়েছে',
  task_round_failed: 'নির্ধারিত কাজ {{command}} এই রাউন্ডে ব্যর্থ হয়েছে, সময়সূচি চলতে থাকে',
  task_lease_failed:
    'নির্ধারিত কাজ {{command}} প্রতিযোগিতা বজায় রাখতে পারেনি, একটু পরে আবার চেষ্টা করা হবে',
});
