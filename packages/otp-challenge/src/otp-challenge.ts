import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from 'node:crypto';
import { CacheKey, Caching } from '@aomex/cache';
import { parseDuration, type DurationInput } from '@aomex/common';
import { i18n } from './i18n';
import {
  bumpAttemptsFlow,
  consumeChallengeFlow,
  issueCommitFlow,
  touchCooldownFlow,
  type IssueCommitResult,
} from './otp-flows';
import type {
  ExtractByAction,
  OtpChallengeOptions,
  OtpChallengeView,
  OtpCreateInput,
  OtpCreateResult,
  OtpIssueResult,
  OtpPayloadBase,
  OtpStoredChallenge,
  OtpVerifyInput,
  OtpVerifyResult,
} from './types';

const DEFAULT_TTL: DurationInput = '10m';
const DEFAULT_COOLDOWN: DurationInput = '90s';
const DEFAULT_MAX_ATTEMPTS = 5;
const DEFAULT_CODE_LENGTH = 6;
const DEFAULT_LEADING_ZERO = false;
const DEFAULT_KEY_PREFIX = 'otp-challenge';
const MIN_CODE_LENGTH = 4;
const MAX_CODE_LENGTH = 12;

/**
 * 一次性验证码挑战态：create（可无码）→ issue（出明文）→ verify（校验并消费）。
 *
 * 通道无关；发信 / 短信由应用完成。组合根创建一次后共享：
 * ```ts
 * const otp = new OtpChallenge<MyPayload>({ store: cache, pepper: configs.otp_pepper });
 * const { challengeId } = await otp.create({
 *   destination: email,
 *   ip: ctx.request.ip, // 无 IP 场景传 null
 *   payload: { action: 'register' },
 * });
 * const issued = await otp.issue(challengeId);
 * // await sendMail(email, issued.code);
 * const result = await otp.verify(challengeId, {
 *   code,
 *   expected: { action: 'register' }, // 可选再传 destination 做二次确认
 * });
 * ```
 */
export class OtpChallenge<P extends OtpPayloadBase> {
  protected readonly cache: Caching;
  /** 当前 pepper：仅用于 `issue` */
  protected readonly pepper: string;
  /**
   * `verify` 尝试顺序：当前 `pepper` 在前，其后为去重后的 `previousPeppers`。
   * 比对时会跑完全部钥再返回，降低「第几把钥命中」的计时差异。
   */
  protected readonly verifyPeppers: readonly string[];
  protected readonly ttlMs: number;
  protected readonly cooldownMs: number;
  protected readonly maxAttempts: number;
  protected readonly codeLength: number;
  protected readonly leadingZero: boolean;
  protected readonly rootKey: CacheKey;

  constructor(options: OtpChallengeOptions) {
    this.cache = options.store;
    this.pepper = options.pepper;
    if (!this.pepper.trim()) {
      throw new Error(i18n.t('empty_pepper'));
    }

    const verifyPeppers: string[] = [this.pepper];
    for (const previous of options.previousPeppers ?? []) {
      if (!previous.trim()) {
        throw new Error(i18n.t('empty_pepper'));
      }
      if (!verifyPeppers.includes(previous)) {
        verifyPeppers.push(previous);
      }
    }
    this.verifyPeppers = verifyPeppers;

    this.ttlMs = parseDuration(options.ttl ?? DEFAULT_TTL, 'ceil');
    if (this.ttlMs <= 0) {
      throw new Error(i18n.t('invalid_ttl', { ttl: String(options.ttl) }));
    }

    this.cooldownMs = parseDuration(options.cooldown ?? DEFAULT_COOLDOWN, 'ceil');
    if (this.cooldownMs <= 0) {
      throw new Error(i18n.t('invalid_cooldown', { cooldown: String(options.cooldown) }));
    }

    this.maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
    if (!Number.isInteger(this.maxAttempts) || this.maxAttempts <= 0) {
      throw new Error(
        i18n.t('invalid_max_attempts', { maxAttempts: String(options.maxAttempts) }),
      );
    }

    this.codeLength = options.codeLength ?? DEFAULT_CODE_LENGTH;
    if (
      !Number.isInteger(this.codeLength) ||
      this.codeLength < MIN_CODE_LENGTH ||
      this.codeLength > MAX_CODE_LENGTH
    ) {
      throw new Error(
        i18n.t('invalid_code_length', { codeLength: String(options.codeLength) }),
      );
    }

    this.leadingZero = options.leadingZero ?? DEFAULT_LEADING_ZERO;

    this.rootKey = CacheKey.key(options.keyPrefix ?? DEFAULT_KEY_PREFIX);
  }

  /** 实例默认冷却时长（毫秒），供假发送响应倒计时 */
  get cooldown(): number {
    return this.cooldownMs;
  }

  /** 实例默认挑战 TTL（毫秒） */
  get ttl(): number {
    return this.ttlMs;
  }

  /**
   * 登记挑战，此时尚无可用验证码（`pending`）。
   */
  async create(input: OtpCreateInput<P>): Promise<OtpCreateResult> {
    const destination = input.destination;
    this.assertNonEmptyDestination(destination);

    const ttlMs = input.ttl === undefined ? this.ttlMs : parseDuration(input.ttl, 'ceil');
    if (ttlMs <= 0) {
      throw new Error(i18n.t('invalid_ttl', { ttl: String(input.ttl) }));
    }

    const challengeId = randomBytes(32).toString('base64url');
    const stored: OtpStoredChallenge<P> = {
      challengeId,
      status: 'pending',
      destination,
      ip: input.ip,
      payload: input.payload,
    };
    await this.cache.set(this.challengeKey(challengeId), stored, ttlMs);
    return { challengeId };
  }

  /**
   * 读取挑战视图；不存在或已过期返回 `null`。只读，不签发、不校验、不消费。
   */
  async view(challengeId: string): Promise<OtpChallengeView<P> | null> {
    const stored = await this.load(challengeId);
    if (!stored) return null;
    return {
      challengeId: stored.challengeId,
      status: stored.status,
      destination: stored.destination,
      ip: stored.ip,
      payload: stored.payload,
    };
  }

  /**
   * 签发（或冷却结束后重新签发）数字验证码。
   * 码与 HMAC 在本地算完后，用原子流程一次提交：占冷却 → 写回挑战 → 清失败次数。
   * 写回失败（键已消费/过期）时流程内释放冷却，避免并发双发与复活。
   */
  async issue(challengeId: string): Promise<OtpIssueResult> {
    const stored = await this.load(challengeId);
    if (!stored) {
      return {
        ok: false,
        reason: 'challenge_not_found',
        cooldown: this.cooldownMs,
      };
    }

    const code = this.generateCode();
    const codeHash = this.hashCode(stored, code);
    const next: OtpStoredChallenge<P> = {
      ...stored,
      status: 'issued',
      codeHash,
    };

    const raw = await this.cache.atomic(
      issueCommitFlow,
      {
        challenge: this.challengeKey(challengeId),
        cooldown: this.cooldownKey(stored.destination),
        attempts: this.attemptsKey(challengeId),
      },
      {
        payload: this.cache['encodeValue'](next),
        cooldownMs: this.cooldownMs,
        cooldownValue: this.cache['encodeValue'](Date.now()),
      },
    );
    const commit = JSON.parse(raw) as IssueCommitResult;
    if (!commit.ok) {
      return {
        ok: false,
        reason: commit.reason,
        cooldown: commit.cooldown,
      };
    }
    return { ok: true, code, cooldown: commit.cooldown };
  }

  /**
   * 目标是否仍在发码冷却中。
   */
  async isCoolingDown(destination: string): Promise<boolean> {
    return (await this.cooldownRemaining(destination)) > 0;
  }

  /**
   * 该 `destination` 发码冷却剩余时间（毫秒）；未在冷却中为 `0`。
   */
  async cooldownRemaining(destination: string): Promise<number> {
    const remain = await this.cache.ttl(this.cooldownKey(destination));
    return remain > 0 ? remain : 0;
  }

  /**
   * 在未冷却时写入冷却（不签发码），与 `issue` 同用 `SET NX`（原子流程内）。
   * 已在冷却中则保持原剩余时间，不会被反复调用续期（假发送路径防拒服）。
   * @returns 冷却剩余时间（毫秒），语义同 `cooldownRemaining`
   */
  async touchCooldown(destination: string): Promise<number> {
    this.assertNonEmptyDestination(destination);
    return Number(
      await this.cache.atomic(
        touchCooldownFlow,
        { cooldown: this.cooldownKey(destination) },
        {
          value: this.cache['encodeValue'](Date.now()),
          cooldownMs: this.cooldownMs,
        },
      ),
    );
  }

  /**
   * 校验并消费挑战。成功时 `payload` 按 `expected.action` 收窄。
   */
  async verify<A extends P['action']>(
    challengeId: string,
    input: OtpVerifyInput<A>,
  ): Promise<OtpVerifyResult<ExtractByAction<P, A>>> {
    const stored = await this.load(challengeId);
    if (!stored) {
      return { ok: false, reason: 'challenge_not_found' };
    }

    // 未签发前不暴露 action / destination / ip 是否匹配，避免用 reason 探测挑战内容
    if (stored.status !== 'issued' || !stored.codeHash) {
      return { ok: false, reason: 'code_not_issued' };
    }

    if (stored.payload.action !== input.expected.action) {
      return { ok: false, reason: 'action_mismatch' };
    }

    if (
      input.expected.destination !== undefined &&
      input.expected.destination !== stored.destination
    ) {
      return { ok: false, reason: 'destination_mismatch' };
    }

    if (!this.ipMatches(stored.ip, input.expected.ip)) {
      return { ok: false, reason: 'ip_mismatch' };
    }

    // 先原子占座再比对：避免并发错误码在计数可见前全部通过 get 检查，从而绕过 maxAttempts
    const nextAttempts = await this.bumpAttempts(challengeId);
    if (nextAttempts > this.maxAttempts) {
      return { ok: false, reason: 'too_many_attempts' };
    }

    if (!this.codeMatches(stored, input.code, stored.codeHash)) {
      if (nextAttempts >= this.maxAttempts) {
        return { ok: false, reason: 'too_many_attempts' };
      }
      return { ok: false, reason: 'invalid' };
    }

    // 校验通过后再原子消费：getDel 挑战并清 attempts；没拿到（连点已被消费）→ 失败
    // 不考虑验证期间重新签发的场景，不符合真实场景
    const consumedRaw = await this.cache.atomic(consumeChallengeFlow, {
      challenge: this.challengeKey(challengeId),
      attempts: this.attemptsKey(challengeId),
    });
    const consumed = this.cache['decodeValue'](
      consumedRaw,
    ) as OtpStoredChallenge<P> | null;
    if (!consumed) {
      return { ok: false, reason: 'challenge_not_found' };
    }
    return {
      ok: true,
      destination: consumed.destination,
      ip: consumed.ip,
      payload: consumed.payload as unknown as ExtractByAction<P, A>,
    };
  }

  /**
   * 删除挑战与失败计数（不触碰 destination 冷却）。
   */
  async delete(challengeId: string): Promise<void> {
    await Promise.all([
      this.cache.delete(this.challengeKey(challengeId)),
      this.cache.delete(this.attemptsKey(challengeId)),
    ]);
  }

  protected async load(challengeId: string): Promise<OtpStoredChallenge<P> | null> {
    return this.cache.get<OtpStoredChallenge<P>>(this.challengeKey(challengeId));
  }

  /** `create` / `touchCooldown` 写入路径：拒绝空或纯空白投递目标 */
  protected assertNonEmptyDestination(destination: string): void {
    if (!destination.trim()) {
      throw new Error(i18n.t('empty_destination'));
    }
  }

  /**
   * 生成定长数字码。
   * - `leadingZero`：均匀 `0 … 10^n - 1`，左补零
   * - 默认：均匀 `10^(n-1) … 10^n - 1`，无前导零
   */
  protected generateCode(): string {
    const max = 10 ** this.codeLength;
    if (this.leadingZero) {
      return randomInt(0, max).toString().padStart(this.codeLength, '0');
    }
    const min = 10 ** (this.codeLength - 1);
    return randomInt(min, max).toString();
  }

  /**
   * 用指定 pepper 计算码哈希；默认当前 `pepper`（`issue` 路径）。
   */
  protected hashCode(
    stored: OtpStoredChallenge<P>,
    code: string,
    pepper: string = this.pepper,
  ): string {
    const hmac = createHmac('sha256', pepper);
    // 长度前缀，避免 action/destination 边界拼接歧义（如 "ab"+"c" 与 "a"+"bc"）
    for (const part of [
      stored.challengeId,
      stored.payload.action,
      stored.destination,
      code,
    ]) {
      this.updateHmacPart(hmac, part);
    }
    return hmac.digest('hex');
  }

  /**
   * 对 `verifyPeppers` 逐钥比对；不因中途命中而提前结束循环。
   */
  protected codeMatches(
    stored: OtpStoredChallenge<P>,
    code: string,
    codeHash: string,
  ): boolean {
    let matched = false;
    for (const pepper of this.verifyPeppers) {
      const expected = this.hashCode(stored, code, pepper);
      if (this.equalHash(codeHash, expected)) {
        matched = true;
      }
    }
    return matched;
  }

  protected updateHmacPart(hmac: ReturnType<typeof createHmac>, part: string): void {
    const body = Buffer.from(part, 'utf8');
    const len = Buffer.alloc(4);
    len.writeUInt32BE(body.length);
    hmac.update(len);
    hmac.update(body);
  }

  /**
   * 登记了 IP 时必须传入相同值；登记为 `null` 时不能再传 `expected.ip`。
   */
  protected ipMatches(storedIp: string | null, expectedIp: string | undefined): boolean {
    if (storedIp !== null) return expectedIp === storedIp;
    return expectedIp === undefined;
  }

  /**
   * 原子自增失败次数（与挑战 TTL 对齐在同一流程内完成）。
   * 挑战已消失/已过期（或 `pexpire` 失败）则删掉刚建的 attempts，避免无 TTL 常驻。
   */
  protected async bumpAttempts(challengeId: string): Promise<number> {
    const raw = await this.cache.atomic(bumpAttemptsFlow, {
      attempts: this.attemptsKey(challengeId),
      challenge: this.challengeKey(challengeId),
    });
    return Number(raw);
  }

  protected challengeKey(challengeId: string): CacheKey {
    return this.rootKey.key('challenge', challengeId);
  }

  protected attemptsKey(challengeId: string): CacheKey {
    return this.rootKey.key('attempts', challengeId);
  }

  protected cooldownKey(destination: string): CacheKey {
    const digest = createHash('sha256').update(destination).digest('hex');
    return this.rootKey.key('cooldown', digest);
  }

  protected equalHash(a: string, b: string): boolean {
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
  }
}
