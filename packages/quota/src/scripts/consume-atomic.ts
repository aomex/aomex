import { defineAtomicFlow } from '@aomex/cache';

export type ConsumeAtomicPayload =
  | {
      allowed: false;
      retryAfter: number;
    }
  | {
      allowed: true;
      remaining: number;
      count: number;
      /** 本次窗口代号。退还时必须一致，避免旧凭证打到新窗口上 */
      epoch: string;
      /** 这一笔的字段名，由调用方给出的随机值 */
      receipt: string;
    };

/**
 * 一次往返：读计数 → 加 amount → 超限拒绝（不写），否则写入计数、窗口代号和凭证字段。
 * 同一主体、同一窗口配置只有一把哈希键。
 * `renew=0`（relative）：仅计数不存在时开窗；已有计数保留剩余 TTL，计数为 0 也不重新开窗。
 * `renew=1`（calendar）：用 `bucketStart` 推进日历桶；更大的起点胜出并清零计数；陈旧起点不回滚，按当前桶扣额并用剩余 TTL。
 */
export const consumeAtomicScript = defineAtomicFlow({
  keys: ['slot'],
  argv: ['limit', 'windowMs', 'renew', 'amount', 'epochSeed', 'receipt', 'bucketStart'],
  steps: (step) => {
    const limit = step.num(step.argv('limit'));
    const windowMs = step.num(step.argv('windowMs'));
    const amount = step.num(step.argv('amount'));
    const bucketStart = step.num(step.argv('bucketStart'));
    return [
      step.hGet('slot', 'count', 'raw'),
      step.hGet('slot', 'epoch', 'epochRaw'),
      step.hGet('slot', 'bucket', 'bucketRaw'),
      step.assign('current', 0),
      step.assign('epochId', step.argv('epochSeed')),
      step.assign('writeBucket', 0),
      step.assign('staleCalendar', 0),

      // relative：沿用既有开窗语义
      step.when(step.ne(step.argv('renew'), '1'), [
        step.when(step.ne(step.ref('raw'), null), [
          step.assign('current', step.num(step.ref('raw'))),
          step.when(step.ne(step.ref('epochRaw'), null), [
            step.assign('epochId', step.ref('epochRaw')),
          ]),
        ]),
      ]),

      // calendar：按桶起点推进；陈旧请求不回滚到旧桶
      step.when(step.eq(step.argv('renew'), '1'), [
        step.when(
          step.or(step.eq(step.ref('bucketRaw'), null), step.eq(step.ref('raw'), null)),
          [
            step.assign('current', 0),
            step.assign('epochId', step.argv('epochSeed')),
            step.assign('writeBucket', 1),
          ],
          [
            step.assign('storedBucket', step.num(step.ref('bucketRaw'))),
            step.when(step.gt(bucketStart, step.ref('storedBucket')), [
              step.assign('current', 0),
              step.assign('epochId', step.argv('epochSeed')),
              step.assign('writeBucket', 1),
            ]),
            step.when(step.eq(bucketStart, step.ref('storedBucket')), [
              step.assign('current', step.num(step.ref('raw'))),
              step.when(step.ne(step.ref('epochRaw'), null), [
                step.assign('epochId', step.ref('epochRaw')),
              ]),
            ]),
            step.when(step.lt(bucketStart, step.ref('storedBucket')), [
              step.assign('current', step.num(step.ref('raw'))),
              step.when(step.ne(step.ref('epochRaw'), null), [
                step.assign('epochId', step.ref('epochRaw')),
              ]),
              step.assign('staleCalendar', 1),
            ]),
          ],
        ),
      ]),

      // 负数计数可被加回 limit 以内，等于凭空多出额度
      step.when(step.lt(step.ref('current'), 0), [step.assign('current', 0)]),
      step.assign('next', step.add(step.ref('current'), amount)),

      step.when(step.gt(step.ref('next'), limit), [
        step.pttl('slot', 'cTtl'),
        // -2 不存在，-1 无 TTL，0 已到期：都按整窗重算
        step.when(
          step.lte(step.ref('cTtl'), 0),
          [step.assign('retryAfter', windowMs)],
          [step.assign('retryAfter', step.ref('cTtl'))],
        ),
        step.return({
          allowed: false,
          retryAfter: step.ref('retryAfter'),
        }),
      ]),

      // 默认用调用方给的窗口；relative 后续消耗与 calendar 陈旧请求改回剩余 TTL
      step.assign('px', windowMs),
      step.when(
        step.and(step.ne(step.argv('renew'), '1'), step.ne(step.ref('raw'), null)),
        [
          step.pttl('slot', 'keepTtl'),
          step.when(step.gt(step.ref('keepTtl'), 0), [
            step.assign('px', step.ref('keepTtl')),
          ]),
        ],
      ),
      step.when(step.eq(step.ref('staleCalendar'), 1), [
        step.pttl('slot', 'staleTtl'),
        step.when(step.gt(step.ref('staleTtl'), 0), [
          step.assign('px', step.ref('staleTtl')),
        ]),
      ]),

      step.hSet('slot', 'count', step.ref('next')),
      step.hSet('slot', 'epoch', step.ref('epochId')),
      step.when(step.eq(step.ref('writeBucket'), 1), [
        step.hSet('slot', 'bucket', bucketStart),
      ]),
      step.hSet('slot', step.argv('receipt'), amount),
      step.pexpire('slot', step.ref('px')),

      step.return({
        allowed: true,
        remaining: step.sub(limit, step.ref('next')),
        count: step.ref('next'),
        epoch: step.ref('epochId'),
        receipt: step.argv('receipt'),
      }),
    ];
  },
});
