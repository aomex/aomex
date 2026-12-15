import type { Caching } from '@aomex/cache';
import type { DurationInput } from '@aomex/common';

/** 计数窗口模式 */
export type AttemptWindowMode = 'fixed' | 'sliding';

/**
 * 计数窗口。
 * - `fixed`：首次 `consume` 开窗，窗内累加，到期整窗清零（中途消耗不续期）
 * - `sliding`：每次 `consume` 都将过期时间拨回 `duration`
 */
export type AttemptWindow = {
  mode: AttemptWindowMode;
  /**
   * 窗口时长。毫秒小数向上取整，原子过期时间只接受正整数。
   */
  duration: DurationInput;
};

export type AttemptLimitOptions = {
  /**
   * 缓存门面。组合根应 `const cache = new Caching(adapter)`，再传入此处
   */
  store: Caching;
  /**
   * 窗口内允许的消耗次数上限（每次 `consume` 计一次）；达到后进入 `lockout`
   */
  limit: number;
  /**
   * 消耗计数窗口
   */
  window: AttemptWindow;
  /**
   * 撞线后的封禁时长（与计数窗分离）。毫秒小数向上取整。
   */
  lockout: DurationInput;
  /**
   * 缓存键前缀片段。默认 `attempt-limit`
   */
  keyPrefix?: string;
  /**
   * 首次写入 lockout 时触发（并发下仅抢到键的一方会调用）。
   * 次数与封禁已经提交；回调抛错不会改变 `consume` 的返回值。
   * 需要观察失败时，在回调内部自行处理。
   */
  onLock?: (
    key: string,
    detail: { count: number; lockoutMs: number },
  ) => void | Promise<void>;
};

/** 本次可以继续比对凭证 */
export type AttemptLimitAllowed = {
  allowed: true;
  /** `check` 为剩余可消耗次数；`consume` 为扣掉本次之后的剩余次数 */
  remaining: number;
  /** `check` 为已消耗次数；`consume` 含本次 */
  count: number;
};

/** 已在 lockout 中，或并发消耗已超过 `limit` */
export type AttemptLimitDenied = {
  allowed: false;
  /** 建议等待毫秒数（lockout 剩余 TTL） */
  retryAfter: number;
};

export type AttemptLimitResult = AttemptLimitAllowed | AttemptLimitDenied;
