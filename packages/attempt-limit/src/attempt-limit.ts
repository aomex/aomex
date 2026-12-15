import { createHash } from 'node:crypto';
import { CacheKey, Caching } from '@aomex/cache';
import { parseDuration } from '@aomex/common';
import { i18n } from './i18n';
import { clearAtomicScript } from './scripts/clear-atomic';
import { consumeAtomicScript, type ConsumeAtomicPayload } from './scripts/consume-atomic';
import type { AttemptLimitOptions, AttemptLimitResult } from './types';

const DEFAULT_KEY_PREFIX = 'attempt-limit';

/**
 * 尝试次数限制与撞线冷却：`consume`（验前扣额度）→ 验凭证 → 成功 `clear`。
 *
 * 通道与业务无关；键由应用规范化后传入（邮箱、IP、`user:1:ip:…` 等）。
 * ```ts
 * const attempts = new AttemptLimit({
 *   store: cache,
 *   limit: 5,
 *   window: { mode: 'fixed', duration: '15m' },
 *   lockout: '30m',
 * });
 * const gate = await attempts.consume(email);
 * if (!gate.allowed) return; // gate.retryAfter
 * if (await verifyPassword(...)) {
 *   await attempts.clear(email);
 * }
 * // 失败：额度已在 consume 扣过；最后一次消耗已写入 lockout
 * ```
 */
export class AttemptLimit {
  protected readonly cache: Caching;
  protected readonly limit: number;
  protected readonly sliding: boolean;
  protected readonly windowMs: number;
  protected readonly lockoutMs: number;
  protected readonly rootKey: CacheKey;
  protected readonly onLock?: AttemptLimitOptions['onLock'];

  constructor(options: AttemptLimitOptions) {
    this.cache = options.store;

    this.limit = options.limit;
    if (!Number.isInteger(this.limit) || this.limit <= 0) {
      throw new Error(i18n.t('invalid_limit', { limit: String(options.limit) }));
    }

    const mode = options.window.mode;
    if (mode !== 'fixed' && mode !== 'sliding') {
      throw new Error(i18n.t('invalid_window_mode', { mode: String(mode) }));
    }
    this.sliding = mode === 'sliding';

    this.windowMs = parseDuration(options.window.duration, 'ceil');
    if (this.windowMs <= 0) {
      throw new Error(
        i18n.t('invalid_window', { duration: String(options.window.duration) }),
      );
    }

    this.lockoutMs = parseDuration(options.lockout, 'ceil');
    if (this.lockoutMs <= 0) {
      throw new Error(i18n.t('invalid_lockout', { lockout: String(options.lockout) }));
    }

    this.rootKey = CacheKey.key(options.keyPrefix ?? DEFAULT_KEY_PREFIX);
    this.onLock = options.onLock;
  }

  /**
   * 只读探测：是否仍可尝试、剩余次数或冷却剩余。不写缓存。
   * 供服务端日志 / 受信 UI；勿把 `remaining` 原样回给匿名客户端。
   * 不能代替 `consume` 作为安全闸门。
   */
  async check(key: string): Promise<AttemptLimitResult> {
    this.assertNonEmptyKey(key);
    const denied = await this.lockoutResult(key);
    if (denied) return denied;

    const count = await this.readCount(key);
    if (count >= this.limit) {
      return { allowed: true, remaining: 0, count };
    }
    return { allowed: true, remaining: this.limit - count, count };
  }

  /**
   * 验凭证前消耗一次额度（多键原子：读锁 → 自增 → 窗口 TTL → 必要时写 lockout）。
   * - 进入前已在 lockout，或本次消耗使 `count > limit`：拒绝，调用方不应再比对。
   * - `count <= limit`：允许本轮比对。`count === limit` 时写入 lockout，成功须 `clear`。
   * 已拿到 `count <= limit` 的并发请求不会因旁路刚写上的锁被改判拒绝（额度在自增时已分出）。
   */
  async consume(key: string): Promise<AttemptLimitResult> {
    this.assertNonEmptyKey(key);
    const raw = await this.cache.atomic(
      consumeAtomicScript,
      { count: this.countKey(key), lockout: this.lockoutKey(key) },
      {
        limit: this.limit,
        windowMs: this.windowMs,
        lockoutMs: this.lockoutMs,
        sliding: this.sliding ? 1 : 0,
      },
    );
    const payload = this.parseConsumePayload(raw);
    const result: AttemptLimitResult = payload.allowed
      ? {
          allowed: true,
          remaining: payload.remaining,
          count: payload.count,
        }
      : { allowed: false, retryAfter: payload.retryAfter };
    if (payload.locked) {
      // lockout 已提交；回调抛错不能吞掉闸门结果
      try {
        await this.onLock?.(key, {
          count: payload.count ?? this.limit,
          lockoutMs: this.lockoutMs,
        });
      } catch {
        // 失败由回调自己处理
      }
    }
    return result;
  }

  /**
   * 成功验过后调用：原子清除消耗计数与 lockout。
   */
  async clear(key: string): Promise<void> {
    this.assertNonEmptyKey(key);
    await this.cache.atomic(clearAtomicScript, {
      count: this.countKey(key),
      lockout: this.lockoutKey(key),
    });
  }

  protected assertNonEmptyKey(key: string): void {
    if (!key.trim()) {
      throw new Error(i18n.t('empty_key'));
    }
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
      if (typeof retryAfter !== 'number' || !Number.isFinite(retryAfter)) {
        throw new Error(i18n.t('atomic_payload_invalid'));
      }
      return {
        allowed: false,
        retryAfter,
        locked: body['locked'] === true,
        count: typeof body['count'] === 'number' ? body['count'] : undefined,
      };
    }
    if (body['allowed'] === true) {
      const remaining = body['remaining'];
      const count = body['count'];
      if (
        typeof remaining !== 'number' ||
        typeof count !== 'number' ||
        !Number.isFinite(remaining) ||
        !Number.isFinite(count)
      ) {
        throw new Error(i18n.t('atomic_payload_invalid'));
      }
      return {
        allowed: true,
        remaining,
        count,
        locked: body['locked'] === true,
      };
    }
    throw new Error(i18n.t('atomic_payload_invalid'));
  }

  /**
   * `-2` 表示键不存在。`-1`（存在但无 TTL）按封禁处理，避免永不过期的锁被当成未封禁。
   */
  protected async lockoutResult(key: string): Promise<AttemptLimitResult | null> {
    const remain = await this.cache.ttl(this.lockoutKey(key));
    if (remain === -2) return null;
    if (remain < 0) return { allowed: false, retryAfter: this.lockoutMs };
    if (remain === 0) return null;
    return { allowed: false, retryAfter: remain };
  }

  protected async readCount(key: string): Promise<number> {
    const raw = await this.cache.get(this.countKey(key));
    if (raw === null || raw === undefined) return 0;
    const count = typeof raw === 'number' ? raw : Number(raw);
    return Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  }

  protected countKey(key: string): CacheKey {
    return this.rootKey.key('count', this.digestKey(key));
  }

  protected lockoutKey(key: string): CacheKey {
    return this.rootKey.key('lockout', this.digestKey(key));
  }

  /** 避免原始 key 中的特殊字符进入缓存键，并控制长度 */
  protected digestKey(key: string): string {
    return createHash('sha256').update(key).digest('hex');
  }
}
