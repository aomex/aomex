import { createHash, randomBytes } from 'node:crypto';
import { CacheKey, Caching } from '@aomex/cache';
import { parseDuration } from '@aomex/common';
import { resolveCalendarBucket, resolveTimeZone } from './calendar';
import { i18n } from './i18n';
import { consumeAtomicScript, type ConsumeAtomicPayload } from './scripts/consume-atomic';
import { refundAtomicScript, resetAtomicScript } from './scripts/refund-atomic';
import { usageAtomicScript, type UsageAtomicPayload } from './scripts/usage-atomic';
import type {
  QuotaCalendarUnit,
  QuotaOptions,
  QuotaResult,
  QuotaUsage,
  QuotaWindow,
} from './types';

const DEFAULT_KEY_PREFIX = 'quota';
/** 凭证字段名：`r` + 16 字节十六进制。避开 `count` / `epoch`，也不被当成数字 */
const RECEIPT_TEXT = /^r[0-9a-f]{32}$/;

type RelativeWindowState = {
  kind: 'relative';
  windowMs: number;
};

type CalendarWindowState = {
  kind: 'calendar';
  unit: QuotaCalendarUnit;
  timeZone: string;
};

type ConsumeTarget = {
  cacheKey: CacheKey;
  windowMs: number;
  renew: boolean;
  /** calendar 桶起点毫秒；relative 固定传 0 */
  bucketStart: number;
};

/**
 * 时段业务额度：`consume` 扣额，满了等到窗/桶过期；`usage` 只读用量；管理端可用 `reset` 清零。
 *
 * ```ts
 * const quota = new Quota({
 *   store: cache,
 *   limit: 10,
 *   window: { mode: 'calendar', unit: 'day' },
 * });
 * const gate = await quota.consume(userId);
 * if (!gate.allowed) return; // gate.retryAfter
 * try {
 *   await send();
 * } catch {
 *   await gate.refund();
 * }
 * // const view = await quota.usage(userId); // 展示 remaining，勿当闸门
 * ```
 */
export class Quota {
  protected readonly cache: Caching;
  protected readonly limit: number;
  protected readonly rootKey: CacheKey;
  protected readonly windowState: RelativeWindowState | CalendarWindowState;

  constructor(options: QuotaOptions) {
    this.cache = options.store;

    this.limit = options.limit;
    if (!Number.isInteger(this.limit) || this.limit <= 0) {
      throw new Error(i18n.t('invalid_limit', { limit: String(options.limit) }));
    }

    this.windowState = this.parseWindow(options.window);
    this.rootKey = CacheKey.key(options.keyPrefix ?? DEFAULT_KEY_PREFIX);
  }

  /**
   * 原子扣额。默认扣 1；`amount` 须为正整数且 `<= limit`，不够则整次拒绝、不扣。
   */
  async consume(key: string, amount: number = 1): Promise<QuotaResult> {
    this.assertNonEmptyKey(key);
    if (!Number.isInteger(amount) || amount <= 0 || amount > this.limit) {
      throw new Error(i18n.t('invalid_amount', { amount: String(amount) }));
    }

    const target = this.resolveConsumeTarget(key);
    const raw = await this.cache.atomic(
      consumeAtomicScript,
      { slot: target.cacheKey },
      {
        limit: this.limit,
        windowMs: target.windowMs,
        renew: target.renew ? 1 : 0,
        amount,
        epochSeed: this.createEpoch(),
        receipt: this.createReceipt(),
        bucketStart: target.bucketStart,
      },
    );
    const payload = this.parseConsumePayload(raw);
    if (!payload.allowed) return { allowed: false, retryAfter: payload.retryAfter };
    return {
      allowed: true,
      remaining: payload.remaining,
      count: payload.count,
      refund: () =>
        this.refundOnce({
          cacheKey: target.cacheKey,
          epoch: payload.epoch,
          receipt: payload.receipt,
        }),
    };
  }

  /**
   * 只读用量：当前窗 / 当前日历桶的 `count` / `remaining` / `resetAfter`，不扣额。
   * 供展示或日志；不能代替 `consume`，也不要据此做「先看再扣」。
   */
  async usage(key: string): Promise<QuotaUsage> {
    this.assertNonEmptyKey(key);
    const target = this.resolveConsumeTarget(key);
    const raw = await this.cache.atomic(
      usageAtomicScript,
      { slot: target.cacheKey },
      {
        limit: this.limit,
        windowMs: target.windowMs,
        renew: target.renew ? 1 : 0,
        bucketStart: target.bucketStart,
      },
    );
    return this.parseUsagePayload(raw);
  }

  /**
   * 清除当前窗 / 当前日历桶的计数（管理端重置）。
   */
  async reset(key: string): Promise<void> {
    this.assertNonEmptyKey(key);
    const target = this.resolveConsumeTarget(key);
    await this.cache.atomic(resetAtomicScript, { slot: target.cacheKey });
  }

  protected parseWindow(window: QuotaWindow): RelativeWindowState | CalendarWindowState {
    if (window.mode === 'relative') {
      const windowMs = parseDuration(window.duration, 'ceil');
      if (windowMs <= 0) {
        throw new Error(i18n.t('invalid_window', { duration: String(window.duration) }));
      }
      return { kind: 'relative', windowMs };
    }

    let timeZone: string;
    try {
      timeZone = resolveTimeZone(window.timeZone);
    } catch {
      throw new Error(
        i18n.t('invalid_time_zone', {
          timeZone: String(window.timeZone ?? ''),
        }),
      );
    }
    return { kind: 'calendar', unit: window.unit, timeZone };
  }

  protected resolveConsumeTarget(key: string): ConsumeTarget {
    const digest = this.digestKey(key);
    if (this.windowState.kind === 'relative') {
      return {
        cacheKey: this.rootKey.key(digest),
        windowMs: this.windowState.windowMs,
        renew: false,
        bucketStart: 0,
      };
    }
    // 稳定主体键：unit + timeZone 隔离配置；桶身份进 hash，避免跨界双 key
    const bucket = resolveCalendarBucket(
      this.windowState.unit,
      this.windowState.timeZone,
    );
    return {
      cacheKey: this.rootKey.key(
        digest,
        this.windowState.unit,
        this.windowState.timeZone,
      ),
      windowMs: bucket.ttlMs,
      renew: true,
      bucketStart: bucket.startMs,
    };
  }

  protected async refundOnce(input: {
    cacheKey: CacheKey;
    epoch: string;
    receipt: string;
  }): Promise<void> {
    await this.cache.atomic(
      refundAtomicScript,
      { slot: input.cacheKey },
      { epoch: input.epoch, receipt: input.receipt },
    );
  }

  protected assertNonEmptyKey(key: string): void {
    if (!key.trim()) {
      throw new Error(i18n.t('empty_key'));
    }
  }

  protected parseUsagePayload(raw: string): UsageAtomicPayload {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error(i18n.t('atomic_payload_invalid'));
    }
    if (!parsed || typeof parsed !== 'object') {
      throw new Error(i18n.t('atomic_payload_invalid'));
    }
    const body = parsed as Record<string, unknown>;
    const count = body['count'];
    const remaining = body['remaining'];
    const resetAfter = body['resetAfter'];
    if (
      typeof count !== 'number' ||
      typeof remaining !== 'number' ||
      typeof resetAfter !== 'number' ||
      !Number.isFinite(count) ||
      !Number.isFinite(remaining) ||
      !Number.isFinite(resetAfter) ||
      count < 0 ||
      remaining < 0 ||
      resetAfter < 0
    ) {
      throw new Error(i18n.t('atomic_payload_invalid'));
    }
    return { count, remaining, resetAfter };
  }

  protected parseConsumePayload(raw: string): ConsumeAtomicPayload {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error(i18n.t('atomic_payload_invalid'));
    }
    if (!parsed || typeof parsed !== 'object') {
      throw new Error(i18n.t('atomic_payload_invalid'));
    }
    const body = parsed as Record<string, unknown>;
    if (body['allowed'] === false) {
      const retryAfter = body['retryAfter'];
      if (
        typeof retryAfter !== 'number' ||
        !Number.isFinite(retryAfter) ||
        retryAfter <= 0
      ) {
        throw new Error(i18n.t('atomic_payload_invalid'));
      }
      return { allowed: false, retryAfter };
    }
    if (body['allowed'] === true) {
      const remaining = body['remaining'];
      const count = body['count'];
      const epoch = body['epoch'];
      const receipt = body['receipt'];
      if (
        typeof remaining !== 'number' ||
        typeof count !== 'number' ||
        typeof receipt !== 'string' ||
        !Number.isFinite(remaining) ||
        !Number.isFinite(count) ||
        !RECEIPT_TEXT.test(receipt) ||
        remaining < 0 ||
        count < 0 ||
        typeof epoch !== 'string' ||
        epoch.length === 0
      ) {
        throw new Error(i18n.t('atomic_payload_invalid'));
      }
      return { allowed: true, remaining, count, epoch, receipt };
    }
    throw new Error(i18n.t('atomic_payload_invalid'));
  }

  /** 避免原始 key 中的特殊字符进入缓存键，并控制长度 */
  protected digestKey(key: string): string {
    return createHash('sha256').update(key).digest('hex');
  }

  /** 窗口代号。前缀 `w` 避免被原子比较当成数字 */
  protected createEpoch(): string {
    return `w${randomBytes(16).toString('hex')}`;
  }

  /** 这一笔的哈希字段名。128 位随机，同一窗口里撞车可以忽略 */
  protected createReceipt(): string {
    return `r${randomBytes(16).toString('hex')}`;
  }
}
