import { defineAtomicFlow } from '@aomex/cache';

/**
 * 代号一致、且剩余 TTL 为正时，才取走凭证字段并把计数减回去。
 * 减到 0 也保留键和剩余 TTL，避免 relative 窗口被重新打开。
 * 代号已经换过、或没有正的剩余 TTL 时不删凭证，避免退到别的窗口，也避免凭证烧掉后无法再退。
 */
export const refundAtomicScript = defineAtomicFlow({
  keys: ['slot'],
  argv: ['epoch', 'receipt'],
  steps: (step) => [
    step.hGet('slot', step.argv('receipt'), 'refundRaw'),
    step.when(step.eq(step.ref('refundRaw'), null), [step.return({ applied: false })]),

    step.hGet('slot', 'count', 'raw'),
    step.hGet('slot', 'epoch', 'epochRaw'),
    step.when(
      step.or(
        step.eq(step.ref('raw'), null),
        step.eq(step.ref('epochRaw'), null),
        step.ne(step.ref('epochRaw'), step.argv('epoch')),
      ),
      [step.return({ applied: false })],
    ),

    step.assign('current', step.num(step.ref('raw'))),
    step.when(step.lt(step.ref('current'), 0), [step.assign('current', 0)]),
    step.assign('amount', step.num(step.ref('refundRaw'))),
    step.assign('next', step.sub(step.ref('current'), step.ref('amount'))),
    step.when(step.lt(step.ref('next'), 0), [step.assign('next', 0)]),

    step.pttl('slot', 'keepTtl'),
    // 先看剩余时间。非正数时不删凭证，否则计数没减、凭证也没了
    step.when(step.lte(step.ref('keepTtl'), 0), [step.return({ applied: false })]),
    step.hGetDel('slot', step.argv('receipt'), 'burned'),
    step.when(step.eq(step.ref('burned'), null), [step.return({ applied: false })]),
    step.hSet('slot', 'count', step.ref('next')),
    step.pexpire('slot', step.ref('keepTtl')),
    step.return({ applied: true }),
  ],
});

/** 删除当前窗口的整把哈希键。 */
export const resetAtomicScript = defineAtomicFlow({
  keys: ['slot'],
  steps: (step) => [step.del('slot'), step.return('1')],
});
