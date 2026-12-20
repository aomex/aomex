import { I18n } from '@aomex/common';
import { zh } from './zh-cn';

/** 繁體中文（台灣） */
export default I18n.satisfies(zh).define({
  eject: '匯出排程任務列表',
  start: '啟動排程任務',
  stop: '停止排程任務',
  stats: '查看排程任務執行狀態',
  not_started: '排程任務未啟動，連接埠：{{port}}',
  invalid_cron_time: '排程任務 {{command}} 的 Cron 運算式無效：{{time}}',
  invalid_port: '排程任務使用了無效的服務連接埠：{{port}}（有效範圍：1-65535）',
  invalid_stuck_timeout: '排程任務 {{command}} 的卡住逾時無效：{{timeout}}（必須大於 0）',
  invalid_max_old_space_size:
    '排程任務 {{command}} 的 maxOldSpaceSize 無效：{{size}}（必須是大於 0 的整數，單位 MiB）',
  invalid_max_old_space_size_percentage:
    '排程任務 {{command}} 的 maxOldSpaceSize 無效：{{size}}（百分比必須大於 0 且不超過 100，例如 20%）',
  invalid_uv_threadpool_size:
    "排程任務 {{command}} 的 uvThreadpoolSize 無效：{{size}}（必須是 1 到 1024 的整數，或 'system'）",
  invalid_v8_pool_size:
    "排程任務 {{command}} 的 v8PoolSize 無效：{{size}}（必須是 1 到 16 的整數，或 'system'）",
  invalid_malloc_arena_max:
    "排程任務 {{command}} 的 mallocArenaMax 無效：{{size}}（必須是大於 0 的整數，或 'system'）",
  task_not_exited: '排程任務 {{command}} 沒有正常結束，已強制終止',
  task_stuck_timeout: '排程任務 {{command}} 卡住超過 {{timeout}}，已強制終止',
  task_round_failed: '排程任務 {{command}} 本輪執行失敗，排程繼續',
  task_lease_failed: '排程任務 {{command}} 維護競態失敗，稍後重試',
});
