import { Caching, defineAtomicFlow } from '@aomex/cache';

const time = Date.now() * 1e3;
const start = process.hrtime.bigint();

/**
 * 单调微秒时间戳（限流窗口与 `resetAt` 共用）。
 */
function getMicroTime(): number {
  return time + Number(process.hrtime.bigint() - start) * 1e-3;
}

export interface RateLimitState {
  /**
   * 标识
   */
  key: string;
  /**
   * 重置的具体时间戳，单位：`us`
   */
  resetAt: number;
  /**
   * 剩余可用请求次数
   */
  remaining: number;
}

/**
 * 滑动窗口：与现网 Redis MULTI 一一对应。
 * `zRemRangeByScore → zCard → zAdd → zRange(0,0) → zRange(-limit,-limit) → zRemRangeByRank → pexpire`
 */
const rateLimitGetAndSetFlow = defineAtomicFlow({
  keys: ['bucket'],
  argv: ['limit', 'windowMs', 'now', 'startTime'],
  steps: (step) => [
    step.zRemRangeByScore('bucket', 0, step.num(step.argv('startTime')), 'trimmed'),
    step.zCard('bucket', 'usedCount'),
    step.zAdd('bucket', step.num(step.argv('now')), step.argv('now'), 'added'),
    step.zRange('bucket', 0, 0, 'oldest'),
    step.zRange(
      'bucket',
      step.sub(0, step.num(step.argv('limit'))),
      step.sub(0, step.num(step.argv('limit'))),
      'oldestInRange',
    ),
    step.zRemRangeByRank(
      'bucket',
      0,
      step.sub(0, step.add(step.num(step.argv('limit')), 1)),
      'rankTrim',
    ),
    step.pexpire('bucket', step.num(step.argv('windowMs'))),
    step.return({
      usedCount: step.ref('usedCount'),
      oldest: step.ref('oldest'),
      oldestInRange: step.ref('oldestInRange'),
    }),
  ],
});

/**
 * 在 `Caching` 上执行滑动窗口计数（原子有序集合）。
 */
export async function getAndSet(
  cache: Caching,
  data: {
    key: string;
    limit: number;
    window: number;
  },
): Promise<RateLimitState> {
  const { key, limit, window: windowMs } = data;
  const now = getMicroTime();
  const windowMicro = windowMs * 1_000;
  const startTime = now - windowMicro;

  const raw = JSON.parse(
    await cache.atomic(
      rateLimitGetAndSetFlow,
      { bucket: key },
      {
        limit,
        windowMs,
        now,
        startTime,
      },
    ),
  ) as {
    usedCount: number;
    oldest: string | null;
    oldestInRange: string | null;
  };

  const remaining = Math.max(limit - Number(raw.usedCount), 0);
  const resetAt = Number(remaining ? raw.oldest : raw.oldestInRange) + windowMicro;

  return { key, remaining, resetAt };
}
