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
  task_not_exited:
    'スケジュールされたタスク {{command}} が正常に終了しなかったため強制終了しました',
  task_stuck_timeout:
    'スケジュールされたタスク {{command}} が {{timeout}} を超えて止まったため強制終了しました',
  task_round_failed:
    'スケジュールされたタスク {{command}} は今回の実行に失敗しました。スケジューリングは続行します',
  task_lease_failed:
    'スケジュールされたタスク {{command}} は競合状態を維持できなかったため、しばらくして再試行します',
});
