import { CacheKey, Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { setTimeout as delay } from 'node:timers/promises';
import { expect, test } from 'vitest';
import { OtpChallenge } from '../src';
import type { OtpStoredChallenge } from '../src/types';

type Payload = { action: 'login' } | { action: 'ab' } | { action: 'a' };

const PEPPER = 'security-test-pepper';

function createOtp(
  overrides?: Partial<ConstructorParameters<typeof OtpChallenge<Payload>>[0]>,
  cache = new Caching(new CacheMemoryAdapter()),
) {
  const otp = new OtpChallenge<Payload>({
    store: cache,
    pepper: PEPPER,
    ttl: '10m',
    cooldown: '90s',
    maxAttempts: 3,
    ...overrides,
  });
  return { cache, otp };
}

test('缓存里没有明文码，get 视图也不含 codeHash', async () => {
  const { cache, otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'a@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const issued = await otp.issue(challengeId);
  expect(issued.ok).toBe(true);
  if (!issued.ok) return;

  const stored = await cache.get<OtpStoredChallenge<Payload>>(
    CacheKey.key('otp-challenge', 'challenge', challengeId),
  );
  expect(stored?.codeHash).toMatch(/^[a-f0-9]{64}$/);
  expect(stored).not.toHaveProperty('code');
  expect(JSON.stringify(stored?.payload)).not.toContain(issued.code);

  const view = await otp.get(challengeId);
  expect(view).not.toHaveProperty('codeHash');
  expect(view?.status).toBe('issued');
});

test('另一把 pepper 无法验过，原 pepper 仍可验', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const { otp } = createOtp({ maxAttempts: 3 }, cache);
  const other = new OtpChallenge<Payload>({
    store: cache,
    pepper: 'another-pepper-value',
  });
  const { challengeId } = await otp.create({
    destination: 'b@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const issued = await otp.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  expect(
    await other.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'b@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'invalid' });

  expect(
    await otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'b@example.com' },
    }),
  ).toMatchObject({ ok: true, destination: 'b@example.com' });
});

test('pepper 轮换：previousPeppers 可验旧哈希；与当前重复的旧钥被去重', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const oldPepper = 'rotate-old';
  const newPepper = 'rotate-new';
  const issuer = new OtpChallenge<Payload>({
    store: cache,
    pepper: oldPepper,
    maxAttempts: 3,
  });
  const rotated = new OtpChallenge<Payload>({
    store: cache,
    pepper: newPepper,
    previousPeppers: [newPepper, oldPepper, oldPepper],
    maxAttempts: 3,
  });
  expect(rotated['verifyPeppers']).toEqual([newPepper, oldPepper]);

  const { challengeId } = await issuer.create({
    destination: 'pepper-rotate@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const issued = await issuer.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  expect(
    await rotated.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'pepper-rotate@example.com' },
    }),
  ).toMatchObject({ ok: true, destination: 'pepper-rotate@example.com' });
});

test('codeMatches 对全部 verifyPeppers 比对，错误码不因多钥而误通过', () => {
  const { otp } = createOtp({
    previousPeppers: ['legacy-a', 'legacy-b'],
  });
  const stored = {
    challengeId: 'id',
    status: 'issued' as const,
    destination: 'x@example.com',
    ip: null,
    payload: { action: 'login' as const },
    codeHash: otp['hashCode'](
      {
        challengeId: 'id',
        status: 'issued',
        destination: 'x@example.com',
        ip: null,
        payload: { action: 'login' },
      },
      '123456',
    ),
  };
  expect(otp['codeMatches'](stored, '123456', stored.codeHash)).toBe(true);
  expect(otp['codeMatches'](stored, '000000', stored.codeHash)).toBe(false);
  expect(
    otp['codeMatches'](stored, '123456', otp['hashCode'](stored, '123456', 'legacy-a')),
  ).toBe(true);
});

test('keyPrefix 隔离，不能跨实例读到挑战', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const a = new OtpChallenge<Payload>({
    store: cache,
    pepper: PEPPER,
    keyPrefix: 'tenant-a',
  });
  const b = new OtpChallenge<Payload>({
    store: cache,
    pepper: PEPPER,
    keyPrefix: 'tenant-b',
  });
  const { challengeId } = await a.create({
    destination: 'c@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  expect(await b.get(challengeId)).toBeNull();
  expect(await b.issue(challengeId)).toEqual({
    ok: false,
    reason: 'challenge_not_found',
    cooldown: 90_000,
  });
});

test('未签发时错误 action / destination / IP 一律 code_not_issued', async () => {
  const { otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'd@example.com',
    ip: '1.1.1.1',
    payload: { action: 'login' },
  });
  expect(
    await otp.verify(challengeId, {
      code: '000000',
      expected: { action: 'ab', destination: 'd@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'code_not_issued' });
  expect(
    await otp.verify(challengeId, {
      code: '000000',
      expected: { action: 'login', destination: 'other@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'code_not_issued' });
  expect(
    await otp.verify(challengeId, {
      code: '000000',
      expected: { action: 'login', destination: 'd@example.com', ip: '9.9.9.9' },
    }),
  ).toEqual({ ok: false, reason: 'code_not_issued' });
});

test('登记了 IP 时漏传 expected.ip 失败，且不消耗验证次数', async () => {
  const { otp } = createOtp({ maxAttempts: 1 });
  const { challengeId } = await otp.create({
    destination: 'e@example.com',
    ip: '8.8.8.8',
    payload: { action: 'login' },
  });
  const issued = await otp.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  expect(
    await otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'e@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'ip_mismatch' });

  expect(
    await otp.verify(challengeId, {
      code: '000000',
      expected: { action: 'login', destination: 'e@example.com', ip: '1.2.3.4' },
    }),
  ).toEqual({ ok: false, reason: 'ip_mismatch' });

  expect(
    await otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'e@example.com', ip: '8.8.8.8' },
    }),
  ).toMatchObject({ ok: true, ip: '8.8.8.8' });
});

test('destination / action 绑定失败不消耗验证次数', async () => {
  const { otp } = createOtp({ maxAttempts: 1 });
  const { challengeId } = await otp.create({
    destination: 'bind@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const issued = await otp.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  expect(
    await otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'other@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'destination_mismatch' });

  expect(
    await otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'ab', destination: 'bind@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'action_mismatch' });

  expect(
    await otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'bind@example.com' },
    }),
  ).toMatchObject({ ok: true, destination: 'bind@example.com' });
});

test('冷却期内重签不会重置失败次数', async () => {
  const { otp } = createOtp({ maxAttempts: 1, cooldown: '60s' });
  const { challengeId } = await otp.create({
    destination: 'f@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const issued = await otp.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  expect(
    await otp.verify(challengeId, {
      code: '000000',
      expected: { action: 'login', destination: 'f@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'too_many_attempts' });
  expect(await otp.issue(challengeId)).toEqual({
    ok: false,
    reason: 'cooling_down',
    cooldown: expect.any(Number),
  });
  expect(
    await otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'f@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'too_many_attempts' });
});

test('冷却结束后重签使旧码失效并清掉失败次数', async () => {
  // maxAttempts≥2：否则一次错码就是 too_many_attempts，测不出 attempts 是否被清
  const { cache, otp } = createOtp({ maxAttempts: 2, cooldown: 30 });
  const { challengeId } = await otp.create({
    destination: 'g@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const first = await otp.issue(challengeId);
  if (!first.ok) throw new Error(first.reason);
  expect(
    await otp.verify(challengeId, {
      code: '000000',
      expected: { action: 'login', destination: 'g@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'invalid' });
  expect(
    await otp.verify(challengeId, {
      code: '000001',
      expected: { action: 'login', destination: 'g@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'too_many_attempts' });

  await delay(80);
  const second = await otp.issue(challengeId);
  expect(second.ok).toBe(true);
  if (!second.ok) return;
  expect(second.code).not.toBe(first.code);
  expect(
    await cache.get(CacheKey.key('otp-challenge', 'attempts', challengeId)),
  ).toBeNull();

  // 失败次数已清：旧码是 invalid 而非 too_many_attempts；新码可过
  expect(
    await otp.verify(challengeId, {
      code: first.code,
      expected: { action: 'login', destination: 'g@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'invalid' });
  expect(
    await otp.verify(challengeId, {
      code: second.code,
      expected: { action: 'login', destination: 'g@example.com' },
    }),
  ).toMatchObject({ ok: true });
});

test('冷却结束后重签的新码可以验过', async () => {
  const { otp } = createOtp({ maxAttempts: 2, cooldown: 30 });
  const { challengeId } = await otp.create({
    destination: 'g2@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const first = await otp.issue(challengeId);
  if (!first.ok) throw new Error(first.reason);
  await delay(80);
  const second = await otp.issue(challengeId);
  if (!second.ok) throw new Error(second.reason);

  expect(
    await otp.verify(challengeId, {
      code: first.code,
      expected: { action: 'login', destination: 'g2@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'invalid' });
  expect(
    await otp.verify(challengeId, {
      code: second.code,
      expected: { action: 'login', destination: 'g2@example.com' },
    }),
  ).toMatchObject({ ok: true });
});

test('touchCooldown 之后不能 issue，挑战保持 pending', async () => {
  const { otp } = createOtp();
  const destination = 'h@example.com';
  const { challengeId } = await otp.create({
    destination,
    ip: null,
    payload: { action: 'login' },
  });
  await otp.touchCooldown(destination);
  expect(await otp.issue(challengeId)).toEqual({
    ok: false,
    reason: 'cooling_down',
    cooldown: expect.any(Number),
  });
  expect((await otp.get(challengeId))?.status).toBe('pending');
});

test('反复 touchCooldown 不会续期冷却，返回值同 cooldownRemaining', async () => {
  const { otp } = createOtp({ cooldown: 200 });
  const destination = 'touch-dos@example.com';
  const first = await otp.touchCooldown(destination);
  expect(first).toBeGreaterThan(0);
  expect(first).toBeLessThanOrEqual(200);
  expect(await otp.cooldownRemaining(destination)).toBeLessThanOrEqual(first);

  await delay(40);
  const touched = await otp.touchCooldown(destination);
  const remain = await otp.cooldownRemaining(destination);
  // 脚本内 PTTL 与随后再读的 TTL 隔了一次往返，允许毫秒级偏差
  expect(Math.abs(touched - remain)).toBeLessThanOrEqual(20);
  expect(touched).toBeLessThan(first);
  expect(touched).toBeLessThanOrEqual(200 - 30);
});

test('delete 不解除冷却，同一 destination 的新挑战也不能马上 issue', async () => {
  const { otp } = createOtp({ cooldown: '60s' });
  const destination = 'i@example.com';
  const { challengeId } = await otp.create({
    destination,
    ip: null,
    payload: { action: 'login' },
  });
  expect((await otp.issue(challengeId)).ok).toBe(true);
  await otp.delete(challengeId);
  expect(await otp.isCoolingDown(destination)).toBe(true);

  const next = await otp.create({
    destination,
    ip: null,
    payload: { action: 'login' },
  });
  expect(await otp.issue(next.challengeId)).toEqual({
    ok: false,
    reason: 'cooling_down',
    cooldown: expect.any(Number),
  });
});

test('destination 不做大小写折叠，冷却按原样隔离', async () => {
  const { otp } = createOtp();
  await otp.touchCooldown('User@example.com');
  expect(await otp.isCoolingDown('User@example.com')).toBe(true);
  expect(await otp.isCoolingDown('user@example.com')).toBe(false);
});

test('并发 issue 只有一次成功', async () => {
  const { otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'j@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const results = await Promise.all([otp.issue(challengeId), otp.issue(challengeId)]);
  expect(results.filter((item) => item.ok)).toHaveLength(1);
  expect(results.filter((item) => !item.ok)).toEqual([
    { ok: false, reason: 'cooling_down', cooldown: expect.any(Number) },
  ]);
});

test('issue 在挑战已过期时不复活、不占冷却', async () => {
  const { cache, otp } = createOtp({ cooldown: 30, ttl: 40 });
  const { challengeId } = await otp.create({
    destination: 'ttl0@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const challengeKey = CacheKey.key('otp-challenge', 'challenge', challengeId);
  expect((await cache.get<OtpStoredChallenge<Payload>>(challengeKey))?.status).toBe(
    'pending',
  );

  await delay(60);
  expect(await otp.issue(challengeId)).toEqual({
    ok: false,
    reason: 'challenge_not_found',
    cooldown: 30,
  });
  expect(await otp.isCoolingDown('ttl0@example.com')).toBe(false);
  expect(await cache.get(challengeKey)).toBeNull();
});

test('并发 verify 正确码只消费一次', async () => {
  const { otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'k@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const issued = await otp.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);
  const results = await Promise.all([
    otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'k@example.com' },
    }),
    otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'k@example.com' },
    }),
  ]);
  expect(results.filter((item) => item.ok)).toHaveLength(1);
  expect(results.filter((item) => !item.ok)).toEqual([
    { ok: false, reason: 'challenge_not_found' },
  ]);
});

test('并发错误码哈希比对次数不超过 maxAttempts', async () => {
  const maxAttempts = 3;
  const { otp } = createOtp({ maxAttempts });
  const { challengeId } = await otp.create({
    destination: 'burst@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const issued = await otp.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  let comparisons = 0;
  const equalHash = otp['equalHash'].bind(otp);
  otp['equalHash'] = (a: string, b: string) => {
    comparisons += 1;
    return equalHash(a, b);
  };

  const results = await Promise.all(
    Array.from({ length: 40 }, (_, i) =>
      otp.verify(challengeId, {
        code: String(i).padStart(6, '0'),
        expected: { action: 'login', destination: 'burst@example.com' },
      }),
    ),
  );

  expect(comparisons).toBe(maxAttempts);
  expect(
    results.filter((item) => !item.ok && item.reason === 'too_many_attempts').length,
  ).toBe(40 - maxAttempts + 1);
  // 前 maxAttempts-1 次占座未满额 → invalid；第 maxAttempts 次占座撞线 → too_many_attempts
  expect(results.filter((item) => !item.ok && item.reason === 'invalid')).toHaveLength(
    maxAttempts - 1,
  );
  expect(
    await otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination: 'burst@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'too_many_attempts' });
});

test('HMAC 对字段边界做长度前缀，拼接歧义不会撞哈希', () => {
  const { otp } = createOtp();
  const shared = {
    challengeId: 'same-id',
    status: 'issued' as const,
    ip: null,
    codeHash: undefined,
  };
  const left = otp['hashCode'](
    { ...shared, destination: 'c', payload: { action: 'ab' } },
    '1',
  );
  const right = otp['hashCode'](
    { ...shared, destination: 'bc', payload: { action: 'a' } },
    '1',
  );
  expect(left).not.toBe(right);
  expect(left).toMatch(/^[a-f0-9]{64}$/);
});

test('challengeId 足够长且不重复', async () => {
  const { otp } = createOtp();
  const ids = await Promise.all(
    Array.from({ length: 20 }, () =>
      otp.create({
        destination: 'm@example.com',
        ip: null,
        payload: { action: 'login' },
      }),
    ),
  );
  const values = ids.map((item) => item.challengeId);
  expect(new Set(values).size).toBe(values.length);
  for (const id of values) expect(id.length).toBeGreaterThanOrEqual(43);
});

test('create 可覆盖更短 TTL', async () => {
  const { cache, otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'n@example.com',
    ip: null,
    payload: { action: 'login' },
    ttl: 80,
  });
  const ttl = await cache.ttl(CacheKey.key('otp-challenge', 'challenge', challengeId));
  expect(ttl).toBeGreaterThan(0);
  expect(ttl).toBeLessThanOrEqual(80);
});

test('create 的 ttl 非正数抛错', async () => {
  const { otp } = createOtp();
  await expect(
    otp.create({
      destination: 'o@example.com',
      ip: null,
      payload: { action: 'login' },
      ttl: 0,
    }),
  ).rejects.toThrow(/ttl/);
});

test('位数边界 4 与 12', async () => {
  for (const codeLength of [4, 12] as const) {
    const { otp } = createOtp({ codeLength });
    const { challengeId } = await otp.create({
      destination: `len${codeLength}@example.com`,
      ip: null,
      payload: { action: 'login' },
    });
    const issued = await otp.issue(challengeId);
    expect(issued.ok).toBe(true);
    if (!issued.ok) continue;
    expect(issued.code).toMatch(new RegExp(`^\\d{${codeLength}}$`));
    expect(issued.code.length).toBe(codeLength);
  }
});

test('签发原子流程抛错时回滚冷却，允许重试', async () => {
  let boomOnce = true;
  class FailFirstIssueWrite extends CacheMemoryAdapter {
    protected override createAtomicLocal() {
      const local = super.createAtomicLocal();
      const setXx = local.setXx.bind(local);
      return {
        ...local,
        setXx: (key: string, value: string, px?: number) => {
          if (key.includes(':challenge:') && boomOnce) {
            boomOnce = false;
            throw new Error('boom');
          }
          return setXx(key, value, px);
        },
      };
    }
  }

  const otp = new OtpChallenge<Payload>({
    store: new Caching(new FailFirstIssueWrite()),
    pepper: PEPPER,
    cooldown: '60s',
  });
  const destination = 'p@example.com';
  const { challengeId } = await otp.create({
    destination,
    ip: null,
    payload: { action: 'login' },
  });
  await expect(otp.issue(challengeId)).rejects.toThrow('boom');
  expect(await otp.isCoolingDown(destination)).toBe(false);
  const issued = await otp.issue(challengeId);
  expect(issued.ok).toBe(true);
});

test('bumpAttempts：挑战已删除时不留下无过期的 attempts 键', async () => {
  const { cache, otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'attempts-orphan@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const issued = await otp.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  const challengeKey = CacheKey.key('otp-challenge', 'challenge', challengeId);
  const attemptsKey = CacheKey.key('otp-challenge', 'attempts', challengeId);
  await cache.delete(challengeKey);

  expect(await otp['bumpAttempts'](challengeId)).toBe(1);
  expect(await cache.get(attemptsKey)).toBeNull();
});

test('bumpAttempts：pexpire 失败时删掉 attempts，避免无 TTL 常驻', async () => {
  const { cache, otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'attempts-expire-fail@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  await otp.issue(challengeId);

  const attemptsKey = CacheKey.key('otp-challenge', 'attempts', challengeId);

  class ExpireFailAdapter extends CacheMemoryAdapter {
    protected override createAtomicLocal() {
      const local = super.createAtomicLocal();
      return {
        ...local,
        pexpire: () => false,
      };
    }
  }

  const failing = new OtpChallenge<Payload>({
    store: new Caching(new ExpireFailAdapter()),
    pepper: PEPPER,
  });
  // 把已签发挑战拷到会失败的 adapter：直接测 bumpAttempts 分支
  const challengeKey = CacheKey.key('otp-challenge', 'challenge', challengeId);
  const stored = await cache.get(challengeKey);
  expect(stored).not.toBeNull();
  await failing['cache'].set(challengeKey, stored!, '10m');

  expect(await failing['bumpAttempts'](challengeId)).toBe(1);
  expect(await failing['cache'].get(attemptsKey)).toBeNull();
});

test('issue 在挑战无过期时间时不占冷却（原子流程 pttl≤0）', async () => {
  const { cache, otp } = createOtp({ cooldown: 30 });
  const { challengeId } = await otp.create({
    destination: 'race-resurrect@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const challengeKey = CacheKey.key('otp-challenge', 'challenge', challengeId);
  const stored = await cache.get<OtpStoredChallenge<Payload>>(challengeKey);
  expect(stored).not.toBeNull();
  // 去掉 TTL：门面 get 仍可读到，但原子流程 pttl 为 -1，不得占冷却或复活
  await cache.set(challengeKey, stored!);
  expect(await cache.ttl(challengeKey)).toBe(-1);

  expect(await otp.issue(challengeId)).toEqual({
    ok: false,
    reason: 'challenge_not_found',
    cooldown: 30,
  });
  expect(await otp.isCoolingDown('race-resurrect@example.com')).toBe(false);
  expect(await cache.get(challengeKey)).toEqual(stored);
});

test('同一 destination 并发 issue 只有一次成功', async () => {
  const { otp } = createOtp();
  const destination = 'same-dest@example.com';
  const first = await otp.create({
    destination,
    ip: null,
    payload: { action: 'login' },
  });
  const second = await otp.create({
    destination,
    ip: null,
    payload: { action: 'login' },
  });
  const results = await Promise.all([
    otp.issue(first.challengeId),
    otp.issue(second.challengeId),
  ]);
  expect(results.filter((item) => item.ok)).toHaveLength(1);
  expect(results.filter((item) => !item.ok)).toEqual([
    { ok: false, reason: 'cooling_down', cooldown: expect.any(Number) },
  ]);
  const pending = results[0]?.ok ? second.challengeId : first.challengeId;
  expect((await otp.get(pending))?.status).toBe('pending');
});

test('冷却键无过期时 issue 返回默认冷却且不续期', async () => {
  const { cache, otp } = createOtp({ cooldown: 30 });
  const destination = 'immortal-cool@example.com';
  const { challengeId } = await otp.create({
    destination,
    ip: null,
    payload: { action: 'login' },
  });
  const cooldownKey = otp['cooldownKey'](destination);
  await cache.set(cooldownKey, 1);
  expect(await cache.ttl(cooldownKey)).toBe(-1);

  expect(await otp.issue(challengeId)).toEqual({
    ok: false,
    reason: 'cooling_down',
    cooldown: 30,
  });
  expect(await cache.ttl(cooldownKey)).toBe(-1);
  expect((await otp.get(challengeId))?.status).toBe('pending');
});

test('冷却键无过期时 touchCooldown 返回 0 且不续期', async () => {
  const { cache, otp } = createOtp({ cooldown: 30 });
  const destination = 'immortal-touch@example.com';
  const cooldownKey = otp['cooldownKey'](destination);
  await cache.set(cooldownKey, 1);
  expect(await cache.ttl(cooldownKey)).toBe(-1);

  expect(await otp.touchCooldown(destination)).toBe(0);
  expect(await cache.ttl(cooldownKey)).toBe(-1);
  expect(await otp.isCoolingDown(destination)).toBe(false);
});

test('issue 写回失败时释放冷却，且不改挑战、不清失败次数', async () => {
  class RejectChallengeWrite extends CacheMemoryAdapter {
    protected override createAtomicLocal() {
      const local = super.createAtomicLocal();
      const setXx = local.setXx.bind(local);
      return {
        ...local,
        setXx: (key: string, value: string, px?: number) => {
          if (key.includes(':challenge:')) return false;
          return setXx(key, value, px);
        },
      };
    }
  }

  const cache = new Caching(new RejectChallengeWrite());
  const otp = new OtpChallenge<Payload>({
    store: cache,
    pepper: PEPPER,
    cooldown: 30,
  });
  const destination = 'setxx-fail@example.com';
  const { challengeId } = await otp.create({
    destination,
    ip: null,
    payload: { action: 'login' },
  });
  const attemptsKey = CacheKey.key('otp-challenge', 'attempts', challengeId);
  await cache.set(attemptsKey, 2, '1m');

  expect(await otp.issue(challengeId)).toEqual({
    ok: false,
    reason: 'challenge_not_found',
    cooldown: 30,
  });
  expect(await otp.isCoolingDown(destination)).toBe(false);
  expect((await otp.get(challengeId))?.status).toBe('pending');
  expect(await cache.get(attemptsKey)).toBe(2);
});

test('重签不把挑战 TTL 续回满额', async () => {
  const { cache, otp } = createOtp({ ttl: 800, cooldown: 30 });
  const { challengeId } = await otp.create({
    destination: 'no-refresh@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  const challengeKey = CacheKey.key('otp-challenge', 'challenge', challengeId);
  expect((await otp.issue(challengeId)).ok).toBe(true);
  const before = await cache.ttl(challengeKey);
  expect(before).toBeGreaterThan(0);

  await delay(50);
  const again = await otp.issue(challengeId);
  expect(again.ok).toBe(true);
  const after = await cache.ttl(challengeKey);
  expect(after).toBeGreaterThan(0);
  expect(after).toBeLessThan(before - 20);
});

test('bumpAttempts：再次自增不续期', async () => {
  const { cache, otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'bump-ttl@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  expect((await otp.issue(challengeId)).ok).toBe(true);
  const attemptsKey = CacheKey.key('otp-challenge', 'attempts', challengeId);
  const challengeKey = CacheKey.key('otp-challenge', 'challenge', challengeId);

  expect(await otp['bumpAttempts'](challengeId)).toBe(1);
  const first = await cache.ttl(attemptsKey);
  const challengeTtl = await cache.ttl(challengeKey);
  expect(first).toBeGreaterThan(0);
  expect(first).toBeLessThanOrEqual(challengeTtl);

  await delay(40);
  expect(await otp['bumpAttempts'](challengeId)).toBe(2);
  const second = await cache.ttl(attemptsKey);
  expect(second).toBeGreaterThan(0);
  expect(second).toBeLessThan(first);
});

test('bumpAttempts：挑战无过期时间时不留下 attempts，挑战仍在', async () => {
  const { cache, otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'bump-nottl@example.com',
    ip: null,
    payload: { action: 'login' },
  });
  expect((await otp.issue(challengeId)).ok).toBe(true);
  const challengeKey = CacheKey.key('otp-challenge', 'challenge', challengeId);
  const attemptsKey = CacheKey.key('otp-challenge', 'attempts', challengeId);
  const stored = await cache.get(challengeKey);
  expect(stored).not.toBeNull();
  await cache.set(challengeKey, stored!);
  expect(await cache.ttl(challengeKey)).toBe(-1);

  expect(await otp['bumpAttempts'](challengeId)).toBe(1);
  expect(await cache.get(attemptsKey)).toBeNull();
  expect(await cache.get(challengeKey)).toEqual(stored);
});

test('verify 成功后清掉失败次数', async () => {
  const { cache, otp } = createOtp({ maxAttempts: 3 });
  const destination = 'verify-clear@example.com';
  const { challengeId } = await otp.create({
    destination,
    ip: null,
    payload: { action: 'login' },
  });
  const issued = await otp.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  expect(
    await otp.verify(challengeId, {
      code: '000000',
      expected: { action: 'login', destination },
    }),
  ).toEqual({ ok: false, reason: 'invalid' });
  const attemptsKey = CacheKey.key('otp-challenge', 'attempts', challengeId);
  const challengeKey = CacheKey.key('otp-challenge', 'challenge', challengeId);
  expect(await cache.get(attemptsKey)).toBe(1);

  expect(
    await otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination },
    }),
  ).toMatchObject({ ok: true });
  expect(await cache.get(attemptsKey)).toBeNull();
  expect(await cache.get(challengeKey)).toBeNull();
});

test('verify 比对通过后挑战已消失则失败，并清掉 attempts', async () => {
  const { cache, otp } = createOtp();
  const destination = 'verify-gone@example.com';
  const { challengeId } = await otp.create({
    destination,
    ip: null,
    payload: { action: 'login' },
  });
  const issued = await otp.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);
  const challengeKey = CacheKey.key('otp-challenge', 'challenge', challengeId);
  const attemptsKey = CacheKey.key('otp-challenge', 'attempts', challengeId);

  const bump = otp['bumpAttempts'].bind(otp);
  otp['bumpAttempts'] = async (id: string) => {
    const count = await bump(id);
    await cache.delete(challengeKey);
    return count;
  };

  expect(
    await otp.verify(challengeId, {
      code: issued.code,
      expected: { action: 'login', destination },
    }),
  ).toEqual({ ok: false, reason: 'challenge_not_found' });
  expect(await cache.get(attemptsKey)).toBeNull();
  expect(await cache.get(challengeKey)).toBeNull();
});
