import { defineAtomicFlow } from '@aomex/cache';

/** `issueCommitFlow` 的返回值；`cooldown` 单位毫秒，失败时也给出建议倒计时 */
export type IssueCommitResult =
  | { ok: true; cooldown: number }
  | {
      ok: false;
      reason: 'challenge_not_found' | 'cooling_down';
      cooldown: number;
    };

/**
 * `issue` 提交：占冷却 → 写回挑战 → 清失败次数（一次往返）。
 * 挑战已无 / 过期则不占冷却；冷却已占用则返回剩余时间（≤0 时回退默认冷却）；
 * 写回失败则释放刚占的冷却。
 */
export const issueCommitFlow = defineAtomicFlow({
  keys: ['challenge', 'cooldown', 'attempts'],
  argv: ['payload', 'cooldownMs', 'cooldownValue'],
  steps: (step) => {
    const cooldownMs = step.num(step.argv('cooldownMs'));
    const challengeMissing = () =>
      step.return({
        ok: false,
        reason: 'challenge_not_found',
        cooldown: cooldownMs,
      });
    return [
      step.pttl('challenge', 'remain'),
      step.when(step.lte(step.ref('remain'), 0), [challengeMissing()]),
      step.setNx('cooldown', step.argv('cooldownValue'), cooldownMs, 'reserved'),
      step.when(step.eq(step.ref('reserved'), false), [
        step.pttl('cooldown', 'coolRemain'),
        step.when(
          step.gt(step.ref('coolRemain'), 0),
          [
            step.return({
              ok: false,
              reason: 'cooling_down',
              cooldown: step.ref('coolRemain'),
            }),
          ],
          [
            step.return({
              ok: false,
              reason: 'cooling_down',
              cooldown: cooldownMs,
            }),
          ],
        ),
      ]),
      step.setXx('challenge', step.argv('payload'), step.ref('remain'), 'written'),
      step.when(step.eq(step.ref('written'), false), [
        step.del('cooldown'),
        challengeMissing(),
      ]),
      step.del('attempts'),
      step.return({ ok: true, cooldown: cooldownMs }),
    ];
  },
});

/**
 * 失败次数自增；首次创建时对齐挑战剩余 TTL。
 * 挑战已消失/无过期则删掉刚建的 attempts，避免无 TTL 常驻。
 * 再次自增不改 TTL。
 */
export const bumpAttemptsFlow = defineAtomicFlow({
  keys: ['attempts', 'challenge'],
  steps: (step) => [
    step.incr('attempts', 'count'),
    step.when(step.eq(step.ref('count'), 1), [
      step.pttl('challenge', 'ttl'),
      step.when(
        step.gt(step.ref('ttl'), 0),
        [
          step.pexpire('attempts', step.ref('ttl'), 'expired'),
          step.when(step.eq(step.ref('expired'), false), [step.del('attempts')]),
        ],
        [step.del('attempts')],
      ),
    ]),
    step.return(step.ref('count')),
  ],
});

/**
 * 校验成功后取走挑战并清失败次数。
 * 挑战已不在时仍删除 attempts；返回原始字符串，缺失时为 JSON `null`。
 */
export const consumeChallengeFlow = defineAtomicFlow({
  keys: ['challenge', 'attempts'],
  steps: (step) => [
    step.getDel('challenge', 'raw'),
    step.del('attempts'),
    step.when(step.eq(step.ref('raw'), null), [step.return(null)]),
    step.return(step.ref('raw')),
  ],
});

/**
 * 未冷却时写入冷却。返回剩余毫秒；键无过期或已消失时为 `0`（不续期）。
 */
export const touchCooldownFlow = defineAtomicFlow({
  keys: ['cooldown'],
  argv: ['value', 'cooldownMs'],
  steps: (step) => [
    step.setNx('cooldown', step.argv('value'), step.num(step.argv('cooldownMs'))),
    step.pttl('cooldown', 'remain'),
    step.when(
      step.gt(step.ref('remain'), 0),
      [step.return(step.ref('remain'))],
      [step.return(0)],
    ),
  ],
});
