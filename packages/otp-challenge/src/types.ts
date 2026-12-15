import type { Caching } from '@aomex/cache';
import type { DurationInput } from '@aomex/common';

/** 业务 payload 须含可判别的 `action`，供 `verify` 收窄 */
export type OtpPayloadBase = {
  action: string;
};

/**
 * 按 `action` 从 payload 联合中取出对应分支。
 * 支持单分支内 `action: 'a' | 'b'`：传入 `'a'` 时将 `action` 收窄为 `'a'`，并保留其余字段。
 */
export type ExtractByAction<
  P extends OtpPayloadBase,
  A extends P['action'],
> = P extends unknown
  ? A extends P['action']
    ? Omit<P, 'action'> & { action: A }
    : never
  : never;

/**
 * 对外可见的挑战视图（不含哈希）。
 * `pending`：已登记、尚未签发可用码；`issued`：已签发。
 */
export type OtpChallengeView<P extends OtpPayloadBase> = {
  challengeId: string;
  status: 'pending' | 'issued';
  destination: string;
  /** 登记时的 IP；无绑定则为 `null` */
  ip: string | null;
  payload: P;
};

/**
 * `verify` 失败原因。供应用分支与日志使用；**勿原样返回给终端用户**（反枚举时对外统一成验证失败即可）。
 */
export type OtpVerifyReason =
  /**
   * 挑战不存在或已过期，或成功校验后已被消费（含并发下另一请求先消费）。
   */
  | 'challenge_not_found'
  /**
   * 挑战还在，但从未成功签发过可用码（`status === 'pending'`，无 `codeHash`）。
   *
   * 典型场景：
   * - `create` 之后、第一次 `issue` 之前就调用了 `verify`（此时即使 `action` / IP 不对，也先返回本原因，避免探测）
   * - 应用策略决定不发信（如 `skipSend`、日额度耗尽），只 `touchCooldown` 假成功，从未调用 `issue`
   * - `issue` 因挑战已消失失败后仍拿原 `challengeId` 去 `verify`
   *
   * 挑战已删或过期——是 `challenge_not_found`。
   */
  | 'code_not_issued'
  /**
   * 验证码错误（哈希不匹配），且尚未达到 `maxAttempts`。
   */
  | 'invalid'
  /**
   * 存储的 `payload.action` 与 `expected.action` 不一致。
   */
  | 'action_mismatch'
  /**
   * 传入了 `expected.destination`，且与挑战登记的投递目标不一致。
   * 省略 `expected.destination` 时不做此项比对。
   */
  | 'destination_mismatch'
  /**
   * IP 绑定未通过。登记了 IP 时必须传入相同的 `expected.ip`（漏传也算失败）；
   * 登记为 `null` 时若仍传入 `expected.ip` 也会失败。未签发时先返回 `code_not_issued`，不会走到这里。
   */
  | 'ip_mismatch'
  /**
   * 该挑战错误校验次数已达 `maxAttempts`（本次撞线、此前已满额，或并发占座超出上限）。
   * 占座在哈希比对之前完成，因此超额请求不会再消耗比对算力。
   */
  | 'too_many_attempts';

export type OtpVerifySuccess<P extends OtpPayloadBase> = {
  ok: true;
  /** 挑战登记时的投递目标，便于校验成功后再次 `create` */
  destination: string;
  /** 挑战登记时的 IP；无绑定则为 `null` */
  ip: string | null;
  payload: P;
};

export type OtpVerifyFailure = {
  ok: false;
  reason: OtpVerifyReason;
};

export type OtpVerifyResult<P extends OtpPayloadBase> =
  OtpVerifySuccess<P> | OtpVerifyFailure;

export type OtpCreateInput<P extends OtpPayloadBase> = {
  /** 投递目标（邮箱 / 手机号等），由应用规范化后传入 */
  destination: string;
  payload: P;
  /**
   * 客户端 IP 绑定。有则传字符串；无绑定场景（队列、CLI 等）显式传 `null`。
   * 登记了 IP 时，`verify` 必须带相同的 `expected.ip`；登记为 `null` 时不得再传。
   */
  ip: string | null;
  /** 覆盖实例默认 TTL */
  ttl?: DurationInput;
};

export type OtpCreateResult = {
  challengeId: string;
};

/**
 * `issue` 失败原因。
 * - `challenge_not_found`：挑战不存在或已过期
 * - `cooling_down`：该 `destination` 仍在冷却中（含并发第二次 `issue`）。不会轮换验证码，也不会清掉失败次数
 */
export type OtpIssueReason = 'challenge_not_found' | 'cooling_down';

export type OtpIssueResult =
  | {
      ok: true;
      /** 明文验证码，仅此刻返回一次；勿写入日志 */
      code: string;
      /** 本次签发写入的冷却时长，单位毫秒 */
      cooldown: number;
    }
  | {
      ok: false;
      reason: OtpIssueReason;
      /**
       * 建议倒计时，单位毫秒。
       * `cooling_down` 为冷却剩余时间；`challenge_not_found` 为实例默认冷却（便于假成功对齐倒计时）。
       */
      cooldown: number;
    };

export type OtpVerifyInput<A extends string> = {
  code: string;
  expected: {
    action: A;
    /**
     * 可选。传入时须与 `create` 时登记的投递目标一致（由应用规范化后传入）；
     * 省略则跳过比对（以存储为准，成功结果仍返回 `destination`）。
     */
    destination?: string;
    ip?: string;
  };
};

export type OtpChallengeOptions = {
  /**
   * 缓存门面。组合根应 `const cache = new Caching(adapter)`，再传入此处
   */
  store: Caching;
  /**
   * 服务器侧 HMAC 密钥（pepper）：写入缓存的是码的 HMAC，不是明文。
   * 用于在 **缓存/Redis 泄露但本密钥未泄露** 时，阻止攻击者离线穷举短验证码。
   * 须由应用注入（环境变量 / 密钥管理）；禁止写死在仓库里或使用可猜测的弱值。
   * `issue` 始终用本密钥；轮换时把旧钥放进 `previousPeppers`，`verify` 仍可验过过渡期内的旧哈希。
   */
  pepper: string;
  /**
   * 轮换过渡期的旧 pepper 列表。仅 `verify` 会尝试；`issue` 只用当前 `pepper`。
   * 条目不得为空或纯空白。与当前 `pepper` 相同的项会被忽略（不重复尝试）。
   */
  previousPeppers?: readonly string[];
  /**
   * 挑战存活时间。默认 `10 minutes`
   */
  ttl?: DurationInput;
  /**
   * 同一 `destination` 的发码冷却（`issue` / `touchCooldown` 均 `SET NX`，不可续期）。默认 `90s`
   */
  cooldown?: DurationInput;
  /**
   * 单次挑战允许的错误校验次数上限。默认 `5`
   */
  maxAttempts?: number;
  /**
   * 数字码位数（4～12）。默认 `6`。
   * - `leadingZero: false`（默认）：取值 `10^(n-1)`～`10^n - 1`，恒为 n 位且无前导零
   * - `leadingZero: true`：取值 `0`～`10^n - 1` 左补零，可含前导零（如 6 位时的 `000042`）
   */
  codeLength?: number;
  /**
   * 数字码是否允许前导零，比如 `000042`。默认 `false`（首位为 1～9）。
   */
  leadingZero?: boolean;
  /**
   * 缓存键前缀片段。默认 `otp-challenge`
   */
  keyPrefix?: string;
};

/** 内部持久化形状（含哈希） */
export type OtpStoredChallenge<P extends OtpPayloadBase> = {
  challengeId: string;
  status: 'pending' | 'issued';
  destination: string;
  ip: string | null;
  payload: P;
  codeHash?: string;
};
