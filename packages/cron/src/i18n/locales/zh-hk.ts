import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** 繁體中文（香港） */
export default I18n.satisfies(zh).define({
  eject: '匯出定時任務列表',
  start: '啟動定時任務',
  stop: '停止定時任務',
  stats: '查看定時任務執行狀態',
  not_started: '定時任務未啟動，端口：{{port}}',
  invalid_cron_time: '定時任務 {{command}} 的 Cron 表達式無效：{{time}}',
  invalid_port: '定時任務使用了無效的服務連接埠：{{port}}（有效範圍：1-65535）',
  invalid_stuck_timeout: '定時任務 {{command}} 的卡住逾時無效：{{timeout}}（必須大於 0）',
  invalid_max_old_space_size:
    '定時任務 {{command}} 的 maxOldSpaceSize 無效：{{size}}（必須是大於 0 的整數，單位 MiB）',
  invalid_max_old_space_size_percentage:
    '定時任務 {{command}} 的 maxOldSpaceSize 無效：{{size}}（百分比必須大於 0 且不超過 100，例如 20%）',
  invalid_uv_threadpool_size:
    "定時任務 {{command}} 的 uvThreadpoolSize 無效：{{size}}（必須是 1 到 1024 的整數，或 'system'）",
  invalid_v8_pool_size:
    "定時任務 {{command}} 的 v8PoolSize 無效：{{size}}（必須是 1 到 16 的整數，或 'system'）",
  invalid_malloc_arena_max:
    "定時任務 {{command}} 的 mallocArenaMax 無效：{{size}}（必須是大於 0 的整數，或 'system'）",
  task_not_exited: '定時任務 {{command}} 沒有正常退出，已強制終止',
  task_stuck_timeout: '定時任務 {{command}} 卡住超過 {{timeout}}，已強制終止',
  task_round_failed: '定時任務 {{command}} 本輪執行失敗，排程繼續',
  task_lease_failed: '定時任務 {{command}} 維護競態失敗，稍後重試',
});
