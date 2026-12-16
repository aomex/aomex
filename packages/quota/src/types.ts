import type { Caching } from '@aomex/cache';
import type { DurationInput } from '@aomex/common';

/** 日历分桶单位 */
export type QuotaCalendarUnit = 'hour' | 'day';

/**
 * 相对窗口：首次 `consume` 起算 `duration`，窗内不续期，到期整窗清零。
 * 与日历界对齐的额度用 `calendar`。
 */
export type QuotaRelativeWindow = {
  mode: 'relative';
  /**
   * 窗口时长。毫秒小数向上取整，原子过期时间只接受正整数。
   */
  duration: DurationInput;
};

/**
 * 按日历界分桶的窗口。
 * - `hour`：该时区当前整点小时分桶，下一整点换桶（DST 回拨用桶起点瞬间消歧）
 * - `day`：该时区自然日 0:00 分桶，次日 0:00 换桶
 * 缓存键按主体 + unit + timeZone 固定；当前桶写入 hash 的 `bucket` 字段，跨界不换键。
 * `timeZone` 省略时使用运行环境时区（`Temporal.Now.timeZoneId()` / `TZ`）。
 */
export type QuotaCalendarWindow = {
  mode: 'calendar';
  unit: QuotaCalendarUnit;
  /** IANA 时区，如 `Asia/Shanghai`；省略则固定为构造时的环境时区 */
  timeZone?: string;
};

export type QuotaWindow = QuotaRelativeWindow | QuotaCalendarWindow;

export type QuotaOptions = {
  /**
   * 缓存门面。组合根应 `const cache = new Caching(adapter)`，再传入此处
   */
  store: Caching;
  /**
   * 窗口内允许的消耗次数上限（每次 `consume` 按 `amount` 累加）
   */
  limit: number;
  /**
   * 额度窗口
   */
  window: QuotaWindow;
  /**
   * 缓存键前缀片段。默认 `quota`
   */
  keyPrefix?: string;
};

/** 本次消耗成功 */
export type QuotaAllowed = {
  allowed: true;
  /** 扣掉本次之后的剩余可消耗次数 */
  remaining: number;
  /** 已消耗次数（含本次） */
  count: number;
  /**
   * 退回这一笔。同一张凭证再调一次则什么都不做。
   * 不删键、不续期；窗口或日历桶已经换过时也不改当前计数。
   */
  refund: () => Promise<void>;
};

/** 额度不足，或并发消耗后已超过 `limit` */
export type QuotaDenied = {
  allowed: false;
  /** 建议等待毫秒数（当前窗 / 当前桶剩余 TTL） */
  retryAfter: number;
};

export type QuotaResult = QuotaAllowed | QuotaDenied;

/**
 * `usage` 的只读用量。不含 `allowed`，不能代替 `consume` 做闸门。
 */
export type QuotaUsage = {
  /** 当前窗 / 当前日历桶内已消耗次数 */
  count: number;
  /** 剩余可消耗次数（`limit - count`，下限 0） */
  remaining: number;
  /**
   * 预计清零前的剩余毫秒。
   * 相对窗尚未开窗时为 `0`；日历窗为当前桶剩余时长。
   */
  resetAfter: number;
};
