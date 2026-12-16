import { defineAtomicFlow } from '@aomex/cache';

export type UsageAtomicPayload = {
  count: number;
  remaining: number;
  /** 当前窗 / 当前日历桶预计清零前的剩余毫秒；相对窗未开窗时为 0 */
  resetAfter: number;
};

/**
 * 只读：按与 `consume` 相同的窗 / 桶规则算出有效计数，不改写哈希。
 * `renew=0`（relative）：无计数视为未开窗。
 * `renew=1`（calendar）：桶起点已推进则有效计数为 0；陈旧起点沿用库内当前桶计数。
 */
export const usageAtomicScript = defineAtomicFlow({
  keys: ['slot'],
  argv: ['limit', 'windowMs', 'renew', 'bucketStart'],
  steps: (step) => {
    const limit = step.num(step.argv('limit'));
    const windowMs = step.num(step.argv('windowMs'));
    const bucketStart = step.num(step.argv('bucketStart'));
    return [
      step.hGet('slot', 'count', 'raw'),
      step.hGet('slot', 'bucket', 'bucketRaw'),
      step.pttl('slot', 'ttl'),
      step.assign('current', 0),
      step.assign('open', 0),

      step.when(step.ne(step.argv('renew'), '1'), [
        step.when(step.ne(step.ref('raw'), null), [
          step.assign('current', step.num(step.ref('raw'))),
          step.assign('open', 1),
        ]),
      ]),

      step.when(step.eq(step.argv('renew'), '1'), [
        step.when(
          step.or(step.eq(step.ref('bucketRaw'), null), step.eq(step.ref('raw'), null)),
          [step.assign('current', 0), step.assign('open', 0)],
          [
            step.assign('storedBucket', step.num(step.ref('bucketRaw'))),
            step.when(step.gt(bucketStart, step.ref('storedBucket')), [
              step.assign('current', 0),
              step.assign('open', 0),
            ]),
            step.when(step.eq(bucketStart, step.ref('storedBucket')), [
              step.assign('current', step.num(step.ref('raw'))),
              step.assign('open', 1),
            ]),
            step.when(step.lt(bucketStart, step.ref('storedBucket')), [
              step.assign('current', step.num(step.ref('raw'))),
              step.assign('open', 1),
            ]),
          ],
        ),
      ]),

      step.when(step.lt(step.ref('current'), 0), [step.assign('current', 0)]),
      step.assign('remaining', step.sub(limit, step.ref('current'))),
      step.when(step.lt(step.ref('remaining'), 0), [step.assign('remaining', 0)]),

      // 默认：相对未开窗 → 0；日历无有效桶计数 → 当前桶剩余时长
      step.assign('resetAfter', 0),
      step.when(step.eq(step.argv('renew'), '1'), [step.assign('resetAfter', windowMs)]),
      step.when(step.eq(step.ref('open'), 1), [
        step.when(
          step.gt(step.ref('ttl'), 0),
          [step.assign('resetAfter', step.ref('ttl'))],
          [step.assign('resetAfter', windowMs)],
        ),
      ]),

      step.return({
        count: step.ref('current'),
        remaining: step.ref('remaining'),
        resetAfter: step.ref('resetAfter'),
      }),
    ];
  },
});
