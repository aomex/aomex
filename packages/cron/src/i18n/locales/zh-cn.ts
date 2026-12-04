import { I18n } from '@aomex/common';

export const zh = I18n.define({
  eject: '导出定时任务列表',
  start: '启动定时任务',
  stop: '停止定时任务',
  stats: '查看定时任务执行状态',
  not_started: '定时任务未启动，端口：{{port}}',
  invalid_cron_time: '定时任务 {{command}} 的 Cron 表达式无效：{{time}}',
  invalid_port: '定时任务使用了无效的服务端口：{{port}}（有效范围：1-65535）',
  invalid_stuck_timeout: '定时任务 {{command}} 的卡住超时无效：{{timeout}}（必须大于 0）',
  task_not_exited: '定时任务 {{command}} 没有正常退出，已强制终止',
  task_stuck_timeout: '定时任务 {{command}} 卡住超过 {{timeout}}，已强制终止',
  task_round_failed: '定时任务 {{command}} 本轮执行失败，调度继续',
  task_lease_failed: '定时任务 {{command}} 维护竞态失败，稍后重试',
});
