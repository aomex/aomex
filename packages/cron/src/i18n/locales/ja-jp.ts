import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** ja-JP */
export default I18n.satisfies(zh).define({
  eject: 'スケジュールされたタスクリストをエクスポートする',
  start: 'スケジュールされたタスクを開始する',
  stop: 'スケジュールされたタスクを停止する',
  stats: 'スケジュールされたタスクの実行ステータスを確認する',
  not_started: 'スケジュールされたタスクは開始されていません。ポート: {{port}}',
  invalid_cron_time:
    'スケジュールされたタスク {{command}} の cron 式が無効です：{{time}}',
  invalid_port:
    'スケジュールされたタスクが無効なサービスポートを使用しています：{{port}}（有効範囲：1-65535）',
  invalid_stuck_timeout:
    'スケジュールされたタスク {{command}} の停滞タイムアウトが無効です：{{timeout}}（0より大きい必要があります）',
  invalid_max_old_space_size:
    'スケジュールされたタスク {{command}} の maxOldSpaceSize が無効です：{{size}}（0より大きい整数である必要があり、単位は MiB）',
  invalid_max_old_space_size_percentage:
    'スケジュールされたタスク {{command}} の maxOldSpaceSize が無効です：{{size}}（パーセントは 0 より大きく 100 以下である必要があります。例: 20%）',
  invalid_uv_threadpool_size:
    "スケジュールされたタスク {{command}} の uvThreadpoolSize が無効です：{{size}}（1 から 1024 までの整数である必要があります、または 'system'）",
  invalid_v8_pool_size:
    "スケジュールされたタスク {{command}} の v8PoolSize が無効です：{{size}}（1 から 16 までの整数である必要があります、または 'system'）",
  invalid_malloc_arena_max:
    "スケジュールされたタスク {{command}} の mallocArenaMax が無効です：{{size}}（0 より大きい整数である必要があります、または 'system'）",
  task_not_exited:
    'スケジュールされたタスク {{command}} が正常に終了しなかったため強制終了しました',
  task_stuck_timeout:
    'スケジュールされたタスク {{command}} が {{timeout}} を超えて止まったため強制終了しました',
  task_round_failed:
    'スケジュールされたタスク {{command}} は今回の実行に失敗しました。スケジューリングは続行します',
  task_lease_failed:
    'スケジュールされたタスク {{command}} は競合状態を維持できなかったため、しばらくして再試行します',
});
