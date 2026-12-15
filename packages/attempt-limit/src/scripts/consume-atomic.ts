import { defineAtomicFlow } from '@aomex/cache';

export type ConsumeAtomicPayload =
  | {
      allowed: false;
      retryAfter: number;
      /** 本次是否新建了 lockout（供 onLock） */
      locked: boolean;
      count?: number;
    }
  | {
      allowed: true;
      remaining: number;
      count: number;
      locked: boolean;
    };

/**
 * 一次往返完成：读封禁 → 自增 → 窗口 TTL → 必要时写 lockout。
 * `pttl` 为 `-2`（不存在）或 `0` 时继续扣次；已在封禁中则直接拒绝且不再 `INCR`。
 */
export const consumeAtomicScript = defineAtomicFlow({
  keys: ['count', 'lockout'],
  argv: ['limit', 'windowMs', 'lockoutMs', 'sliding'],
  steps: (step) => {
    const lockoutMs = step.num(step.argv('lockoutMs'));
    // setNx 只有抢到键的一方 locked=true；计数 TTL 与封禁对齐，避免锁还在、计数先没
    const writeLockout = () => [
      step.setNx('lockout', '1', lockoutMs, 'locked'),
      step.pexpire('count', lockoutMs),
    ];
    return [
      step.pttl('lockout', 'lockTtl'),
      // -1：键在但没有过期时间，按封禁处理，避免永不过期的锁被当成未封禁
      step.when(step.eq(step.ref('lockTtl'), -1), [
        step.return({
          allowed: false,
          retryAfter: lockoutMs,
          locked: false,
        }),
      ]),
      step.when(step.gt(step.ref('lockTtl'), 0), [
        step.return({
          allowed: false,
          retryAfter: step.ref('lockTtl'),
          locked: false,
        }),
      ]),

      step.incr('count', 'count'),
      // sliding 或本窗第一次：拨回窗口时长。fixed 的后续消耗不续期，只补上丢失的 TTL
      step.when(
        step.or(step.eq(step.argv('sliding'), '1'), step.eq(step.ref('count'), 1)),
        [step.pexpire('count', step.num(step.argv('windowMs')))],
        [
          step.pttl('count', 'cTtl'),
          step.when(step.eq(step.ref('cTtl'), -1), [
            step.pexpire('count', step.num(step.argv('windowMs'))),
          ]),
        ],
      ),

      // 并发下超过 limit：拒绝。锁可能已被旁路写上，retryAfter 用实际剩余
      step.when(step.gt(step.ref('count'), step.num(step.argv('limit'))), [
        ...writeLockout(),
        step.pttl('lockout', 'remain'),
        step.when(step.lt(step.ref('remain'), 0), [step.assign('remain', lockoutMs)]),
        step.return({
          allowed: false,
          retryAfter: step.ref('remain'),
          locked: step.ref('locked'),
          count: step.ref('count'),
        }),
      ]),

      // 正好撞线：这一次仍允许比对，同时写入 lockout；成功路径必须 clear
      step.when(step.eq(step.ref('count'), step.num(step.argv('limit'))), [
        ...writeLockout(),
        step.return({
          allowed: true,
          remaining: 0,
          count: step.ref('count'),
          locked: step.ref('locked'),
        }),
      ]),

      step.return({
        allowed: true,
        remaining: step.sub(step.num(step.argv('limit')), step.ref('count')),
        count: step.ref('count'),
        locked: false,
      }),
    ];
  },
});
