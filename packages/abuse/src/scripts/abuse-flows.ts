import { defineAtomicFlow } from '@aomex/cache';

/** `bumpAndMarkFlow` 返回值 */
export type BumpAndMarkResult = {
  count: number;
  /** 是否抢到 hook（仅 `count >= limit` 时可能为 true） */
  marked: boolean;
};

/**
 * 窗口计数：自增；首次或键无 TTL（`-1`）时写入窗口过期。
 * 避免 `INCR` 与 `EXPIRE` 之间崩溃留下永久计数键。
 */
export const bumpCountFlow = defineAtomicFlow({
  keys: ['count'],
  argv: ['windowMs'],
  steps: (step) => {
    const windowMs = step.num(step.argv('windowMs'));
    return [
      step.incr('count', 'count'),
      // 本窗第一次：拨上窗口。后续只补孤儿无 TTL（-1），有剩余过期则不续期
      step.when(
        step.eq(step.ref('count'), 1),
        [step.pexpire('count', windowMs)],
        [
          step.pttl('count', 'cTtl'),
          step.when(step.eq(step.ref('cTtl'), -1), [step.pexpire('count', windowMs)]),
        ],
      ),
      step.return(step.ref('count')),
    ];
  },
});

/**
 * 用户滥用：自增（含补 TTL）→ 未满额直接返回；满额则用计数剩余 TTL 抢 hook。
 * `onBanUser` 仍在脚本外；抢到 `marked=true` 的一方才回调。
 */
export const bumpAndMarkFlow = defineAtomicFlow({
  keys: ['count', 'hook'],
  argv: ['windowMs', 'limit'],
  steps: (step) => {
    const windowMs = step.num(step.argv('windowMs'));
    const limit = step.num(step.argv('limit'));
    return [
      step.incr('count', 'count'),
      // 与 bumpCountFlow 相同：首次写窗口，后续只修 -1
      step.when(
        step.eq(step.ref('count'), 1),
        [step.pexpire('count', windowMs)],
        [
          step.pttl('count', 'cTtl'),
          step.when(step.eq(step.ref('cTtl'), -1), [step.pexpire('count', windowMs)]),
        ],
      ),
      // 未撞线：不碰 hook，避免提前占标记
      step.when(step.lt(step.ref('count'), limit), [
        step.return({ count: step.ref('count'), marked: false }),
      ]),
      // hook 跟计数剩余对齐，窗口已走过的部分不重新拨满；≤0（含 -1/-2）回退整窗
      step.pttl('count', 'hookPx'),
      step.when(step.lte(step.ref('hookPx'), 0), [step.assign('hookPx', windowMs)]),
      // setNx：并发满额只有一方 marked=true；已有 hook 则跳过回调
      step.setNx('hook', '1', step.ref('hookPx'), 'marked'),
      step.return({
        count: step.ref('count'),
        marked: step.ref('marked'),
      }),
    ];
  },
});
