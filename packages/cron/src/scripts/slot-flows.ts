import { defineAtomicFlow } from '@aomex/cache';

/**
 * 仅当槽位仍是自己的 token 时删除。
 * 避免租约过期被别人抢占后，旧进程 get→delete 误删新主人的槽。
 * `token` 须为 `Caching` 编码后的原始串（与 `setNX` 落盘一致）。
 */
export const releaseSlotFlow = defineAtomicFlow({
  keys: ['slot'],
  argv: ['token'],
  steps: (step) => [
    step.compareAndDel('slot', step.argv('token'), 'ok'),
    step.return(step.ref('ok')),
  ],
});

/**
 * 仅当槽位仍是自己的 token 时原值写回并刷新 TTL。
 * 避免 get→expire 窗口里续到别人刚抢到的槽。
 * `token` 同 {@link releaseSlotFlow}；`px` 为正整数毫秒。
 */
export const renewSlotFlow = defineAtomicFlow({
  keys: ['slot'],
  argv: ['token', 'px'],
  steps: (step) => [
    step.compareAndSet(
      'slot',
      step.argv('token'),
      step.argv('token'),
      step.num(step.argv('px')),
      'ok',
    ),
    step.return(step.ref('ok')),
  ],
});
