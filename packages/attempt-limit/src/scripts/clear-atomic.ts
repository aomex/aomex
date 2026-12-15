import { defineAtomicFlow } from '@aomex/cache';

/** 原子清除计数与 lockout。 */
export const clearAtomicScript = defineAtomicFlow({
  keys: ['count', 'lockout'],
  steps: (step) => [step.del('count'), step.del('lockout'), step.return('1')],
});
