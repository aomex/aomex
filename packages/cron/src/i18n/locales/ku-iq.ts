import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ku-IQ */
export default I18n.satisfies(zh).define({
  eject: 'هەناردەکردنی لیستی ئەرکە بەرنامە بۆ داڕێژراوەکان',
  start: 'دەست بە ئەرکێکی بەرنامە بۆ داڕێژراو بکە',
  stop: 'ئەرکە بەرنامە بۆ داڕێژراوەکان بوەستێنە',
  stats: 'دۆخی جێبەجێکردنی ئەرکە بەرنامە بۆ داڕێژراوەکان بپشکنە',
  not_started: 'ئەرکی بەرنامە بۆ داڕێژراو دەستی پێنەکردووە، دەروازە: {{port}}',
  invalid_cron_time: 'دەربڕینی کرۆنی ئەرکی خشتەبەندکراو {{command}} نادروستە: {{time}}',
  invalid_port:
    'ئەرکە خشتەبەندکراوەکان دەروازەیەکی خزمەتگوزاری نادروستیان بەکارهێناوە: {{port}} (مەودای دروست: 1-65535)',
  invalid_stuck_timeout:
    'سنووری گیربوونی ئەرکی خشتەبەندکراو {{command}} نادروستە: {{timeout}} (دەبێت لە 0 گەورەتر بێت)',
  invalid_max_old_space_size:
    'maxOldSpaceSize ـی ئەرکی خشتەبەندکراو {{command}} نادروستە: {{size}} (دەبێت ژمارەیەکی تەواو بێت گەورەتر لە 0، یەکە MiB)',
  invalid_max_old_space_size_percentage:
    'maxOldSpaceSize ـی ئەرکی خشتەبەندکراو {{command}} نادروستە: {{size}} (ڕێژە دەبێت گەورەتر لە 0 و زیاتر نەبێت لە 100، بۆ نموونە 20%)',
  invalid_uv_threadpool_size:
    "uvThreadpoolSize ـی ئەرکی خشتەبەندکراو {{command}} نادروستە: {{size}} (دەبێت ژمارەیەکی تەواو بێت لە 1 تا 1024, یان 'system')",
  invalid_v8_pool_size:
    "v8PoolSize ـی ئەرکی خشتەبەندکراو {{command}} نادروستە: {{size}} (دەبێت ژمارەیەکی تەواو بێت لە 1 تا 16, یان 'system')",
  invalid_malloc_arena_max:
    "mallocArenaMax ـی ئەرکی خشتەبەندکراو {{command}} نادروستە: {{size}} (دەبێت ژمارەیەکی تەواو بێت گەورەتر لە 0, یان 'system')",
  task_not_exited:
    'ئەرکی خشتەبەندکراو {{command}} بە شێوەی ئاسایی دەرنەچوو و بەزۆر وەستێنرا',
  task_stuck_timeout:
    'ئەرکی خشتەبەندکراو {{command}} زیاتر لە {{timeout}} گیر بوو و بەزۆر وەستێنرا',
  task_round_failed:
    'ئەرکی خشتەبەندکراو {{command}} لەم خولەدا شکستی هێنا، خشتەبەندی بەردەوامە',
  task_lease_failed:
    'ئەرکی خشتەبەندکراو {{command}} پێشبڕکێکەی نەپاراست، دوای کەمێک دووبارە هەوڵ دەدرێت',
});
