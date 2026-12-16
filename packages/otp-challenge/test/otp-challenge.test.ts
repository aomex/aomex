import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { afterEach, expect, test, vitest } from 'vitest';
import { OtpChallenge } from '../src';
import type { OtpChallengeOptions } from '../src';

type Payload =
  | { action: 'register'; password: string; subjectKey: string }
  | { action: 'edit-password'; subjectKey: string }
  | { action: 'setup-2fa' };

async function mustIssue(otp: OtpChallenge<Payload>, challengeId: string) {
  const issued = await otp.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);
  return issued;
}

function createOtp(overrides?: Partial<OtpChallengeOptions>) {
  const cache = new Caching(new CacheMemoryAdapter());
  const otp = new OtpChallenge<Payload>({
    store: cache,
    pepper: 'test-pepper-please-change',
    ttl: '10m',
    cooldown: '90s',
    maxAttempts: 3,
    codeLength: 6,
    ...overrides,
  });
  return { cache, otp };
}

afterEach(() => {
  vitest.useRealTimers();
});

test('构造：pepper 为空或纯空白抛错', () => {
  const store = new Caching(new CacheMemoryAdapter());
  expect(() => new OtpChallenge({ store, pepper: '' })).toThrow(/pepper/);
  expect(() => new OtpChallenge({ store, pepper: '   ' })).toThrow(/pepper/);
});

test('构造：previousPeppers 含空或纯空白抛错', () => {
  const store = new Caching(new CacheMemoryAdapter());
  expect(() => new OtpChallenge({ store, pepper: 'x', previousPeppers: [''] })).toThrow(
    /pepper/,
  );
  expect(
    () => new OtpChallenge({ store, pepper: 'x', previousPeppers: ['ok', '  '] }),
  ).toThrow(/pepper/);
});

test('previousPeppers：旧钥签发的码在轮换后仍可验；无旧钥则失败', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const oldPepper = 'pepper-v1';
  const newPepper = 'pepper-v2';
  const legacy = new OtpChallenge<Payload>({
    store: cache,
    pepper: oldPepper,
    maxAttempts: 3,
  });
  const rotated = new OtpChallenge<Payload>({
    store: cache,
    pepper: newPepper,
    previousPeppers: [oldPepper],
    maxAttempts: 3,
  });
  const withoutLegacy = new OtpChallenge<Payload>({
    store: cache,
    pepper: newPepper,
    maxAttempts: 3,
  });

  const { challengeId } = await legacy.create({
    destination: 'rotate@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  const issued = await legacy.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  expect(
    await withoutLegacy.verify(challengeId, {
      code: issued.code,
      expected: { action: 'setup-2fa', destination: 'rotate@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'invalid' });

  // 重新签发：上一次 verify 失败已 bump attempts，但挑战还在
  expect(
    await rotated.verify(challengeId, {
      code: issued.code,
      expected: { action: 'setup-2fa', destination: 'rotate@example.com' },
    }),
  ).toMatchObject({ ok: true, destination: 'rotate@example.com' });
});

test('previousPeppers：issue 只用当前 pepper，旧实例无法验新哈希', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const oldPepper = 'pepper-old';
  const newPepper = 'pepper-new';
  const rotated = new OtpChallenge<Payload>({
    store: cache,
    pepper: newPepper,
    previousPeppers: [oldPepper],
  });
  const legacy = new OtpChallenge<Payload>({
    store: cache,
    pepper: oldPepper,
  });

  const { challengeId } = await rotated.create({
    destination: 'fresh@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  const issued = await rotated.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  expect(
    await legacy.verify(challengeId, {
      code: issued.code,
      expected: { action: 'setup-2fa', destination: 'fresh@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'invalid' });

  expect(
    await rotated.verify(challengeId, {
      code: issued.code,
      expected: { action: 'setup-2fa', destination: 'fresh@example.com' },
    }),
  ).toMatchObject({ ok: true });
});

test('previousPeppers：多把旧钥时命中其中一把即可；错误码仍失败', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const mid = new OtpChallenge<Payload>({
    store: cache,
    pepper: 'pepper-mid',
    maxAttempts: 3,
  });
  const rotated = new OtpChallenge<Payload>({
    store: cache,
    pepper: 'pepper-current',
    previousPeppers: ['pepper-oldest', 'pepper-mid'],
    maxAttempts: 3,
  });

  const { challengeId } = await mid.create({
    destination: 'multi@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  const issued = await mid.issue(challengeId);
  if (!issued.ok) throw new Error(issued.reason);

  expect(
    await rotated.verify(challengeId, {
      code: '000000',
      expected: { action: 'setup-2fa', destination: 'multi@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'invalid' });

  expect(
    await rotated.verify(challengeId, {
      code: issued.code,
      expected: { action: 'setup-2fa', destination: 'multi@example.com' },
    }),
  ).toMatchObject({ ok: true });
});

test('小数毫秒向上取整，签发与 touchCooldown 不因过期时间抛错', async () => {
  const { otp } = createOtp({ ttl: 60_000.5, cooldown: 1.5 });
  expect(otp.ttl).toBe(60_001);
  expect(otp.cooldown).toBe(2);
  expect(createOtp({ ttl: '1.5 hours' }).otp.ttl).toBe(5_400_000);

  const { challengeId } = await otp.create({
    destination: 'frac@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
    ttl: 1_000.2,
  });
  const issued = await otp.issue(challengeId);
  expect(issued.ok).toBe(true);
  if (!issued.ok) return;
  expect(issued.cooldown).toBe(2);

  const remain = await otp.touchCooldown('other-frac@example.com');
  expect(remain).toBeGreaterThan(0);
  expect(remain).toBeLessThanOrEqual(2);
});

test('构造：非法 ttl / cooldown / maxAttempts / codeLength 抛错', () => {
  const store = new Caching(new CacheMemoryAdapter());
  expect(() => new OtpChallenge({ store, pepper: 'x', ttl: 0 })).toThrow(/ttl/);
  expect(() => new OtpChallenge({ store, pepper: 'x', cooldown: 0 })).toThrow(/cooldown/);
  expect(() => new OtpChallenge({ store, pepper: 'x', maxAttempts: 0 })).toThrow(
    /maxAttempts/,
  );
  expect(() => new OtpChallenge({ store, pepper: 'x', maxAttempts: 1.5 })).toThrow(
    /maxAttempts/,
  );
  expect(() => new OtpChallenge({ store, pepper: 'x', codeLength: 3 })).toThrow(
    /codeLength/,
  );
  expect(() => new OtpChallenge({ store, pepper: 'x', codeLength: 13 })).toThrow(
    /codeLength/,
  );
});

test('create 后为 pending，无码可验', async () => {
  const { otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'a@example.com',
    ip: '1.1.1.1',
    payload: {
      action: 'register',
      password: 'hash',
      subjectKey: 'email.register.subject',
    },
  });

  const view = await otp.view(challengeId);
  expect(view).toMatchObject({
    challengeId,
    status: 'pending',
    destination: 'a@example.com',
    ip: '1.1.1.1',
    payload: { action: 'register', password: 'hash' },
  });

  const result = await otp.verify(challengeId, {
    code: '123456',
    expected: { action: 'register', destination: 'a@example.com' },
  });
  expect(result).toEqual({ ok: false, reason: 'code_not_issued' });
});

test('create / touchCooldown：空或纯空白 destination 抛错', async () => {
  const { otp } = createOtp();
  for (const destination of ['', '   ', '\t\n']) {
    await expect(
      otp.create({
        destination,
        ip: null,
        payload: { action: 'setup-2fa' },
      }),
    ).rejects.toThrow(/destination/);
    await expect(otp.touchCooldown(destination)).rejects.toThrow(/destination/);
  }
});

test('issue 返回明文码并进入冷却；verify 成功消费', async () => {
  const { otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'b@example.com',
    ip: null,
    payload: { action: 'edit-password', subjectKey: 'email.reset-password.subject' },
  });

  const issued = await mustIssue(otp, challengeId);
  expect(issued.code).toMatch(/^\d{6}$/);
  expect(issued.cooldown).toBe(90_000);
  expect(await otp.isCoolingDown('b@example.com')).toBe(true);

  const view = await otp.view(challengeId);
  expect(view?.status).toBe('issued');
  expect(view?.ip).toBeNull();

  const ok = await otp.verify(challengeId, {
    code: issued.code,
    expected: { action: 'edit-password', destination: 'b@example.com' },
  });
  expect(ok).toEqual({
    ok: true,
    destination: 'b@example.com',
    ip: null,
    payload: { action: 'edit-password', subjectKey: 'email.reset-password.subject' },
  });

  expect(await otp.view(challengeId)).toBeNull();
  const again = await otp.verify(challengeId, {
    code: issued.code,
    expected: { action: 'edit-password', destination: 'b@example.com' },
  });
  expect(again).toEqual({ ok: false, reason: 'challenge_not_found' });
});

test('issue 不存在', async () => {
  const { otp } = createOtp();
  expect(await otp.issue('missing')).toEqual({
    ok: false,
    reason: 'challenge_not_found',
    cooldown: 90_000,
  });
});

test('错误码累计至 maxAttempts', async () => {
  const { otp } = createOtp({ maxAttempts: 2 });
  const { challengeId } = await otp.create({
    destination: 'c@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  const { code } = await mustIssue(otp, challengeId);

  expect(
    await otp.verify(challengeId, {
      code: '000000',
      expected: { action: 'setup-2fa', destination: 'c@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'invalid' });
  expect(
    await otp.verify(challengeId, {
      code: '000000',
      expected: { action: 'setup-2fa', destination: 'c@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'too_many_attempts' });
  expect(
    await otp.verify(challengeId, {
      code,
      expected: { action: 'setup-2fa', destination: 'c@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'too_many_attempts' });
});

test('action / destination / ip 绑定失败', async () => {
  const { otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'd@example.com',
    ip: '2.2.2.2',
    payload: { action: 'register', password: 'p', subjectKey: 's' },
  });
  const { code } = await mustIssue(otp, challengeId);

  expect(
    await otp.verify(challengeId, {
      code,
      expected: { action: 'edit-password', destination: 'd@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'action_mismatch' });

  expect(
    await otp.verify(challengeId, {
      code,
      expected: { action: 'register', destination: 'other@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'destination_mismatch' });

  expect(
    await otp.verify(challengeId, {
      code,
      expected: { action: 'register', destination: 'd@example.com', ip: '9.9.9.9' },
    }),
  ).toEqual({ ok: false, reason: 'ip_mismatch' });

  expect(
    await otp.verify(challengeId, {
      code,
      expected: { action: 'register', destination: 'd@example.com', ip: '2.2.2.2' },
    }),
  ).toEqual({
    ok: true,
    destination: 'd@example.com',
    ip: '2.2.2.2',
    payload: { action: 'register', password: 'p', subjectKey: 's' },
  });
});

test('verify 可省略 destination；传入错误则 destination_mismatch', async () => {
  const { otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'omit-dest@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  const { code } = await mustIssue(otp, challengeId);

  expect(
    await otp.verify(challengeId, {
      code,
      expected: { action: 'setup-2fa', destination: 'other@example.com' },
    }),
  ).toEqual({ ok: false, reason: 'destination_mismatch' });

  expect(
    await otp.verify(challengeId, {
      code,
      expected: { action: 'setup-2fa' },
    }),
  ).toEqual({
    ok: true,
    destination: 'omit-dest@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
});

test('ip 为 null 时传 expected.ip 会 ip_mismatch', async () => {
  const { otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'n@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  const { code } = await mustIssue(otp, challengeId);
  expect(
    await otp.verify(challengeId, {
      code,
      expected: { action: 'setup-2fa', destination: 'n@example.com', ip: '1.1.1.1' },
    }),
  ).toEqual({ ok: false, reason: 'ip_mismatch' });
});

test('touchCooldown 不签发也可进入冷却，并返回剩余时间', async () => {
  const { otp } = createOtp({ cooldown: 1_000 });
  expect(await otp.isCoolingDown('e@example.com')).toBe(false);
  expect(await otp.cooldownRemaining('e@example.com')).toBe(0);
  const touched = await otp.touchCooldown('e@example.com');
  expect(touched).toBeGreaterThan(0);
  expect(touched).toBeLessThanOrEqual(1_000);
  expect(await otp.isCoolingDown('e@example.com')).toBe(true);
  expect(await otp.cooldownRemaining('e@example.com')).toBeLessThanOrEqual(touched);
  const again = await otp.touchCooldown('e@example.com');
  expect(again).toBeGreaterThan(0);
  expect(again).toBeLessThanOrEqual(touched);
});

test('cooldownRemaining：issue 后可读剩余；过期后为 0', async () => {
  const { otp } = createOtp({ cooldown: 80 });
  const { challengeId } = await otp.create({
    destination: 'cool@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  await mustIssue(otp, challengeId);
  const remain = await otp.cooldownRemaining('cool@example.com');
  expect(remain).toBeGreaterThan(0);
  expect(remain).toBeLessThanOrEqual(80);

  await new Promise((r) => setTimeout(r, 100));
  expect(await otp.cooldownRemaining('cool@example.com')).toBe(0);
  expect(await otp.isCoolingDown('cool@example.com')).toBe(false);
});

test('冷却期内再次 issue 不会轮换验证码', async () => {
  const { otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'f@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  const first = await mustIssue(otp, challengeId);
  const blocked = await otp.issue(challengeId);
  expect(blocked.ok).toBe(false);
  if (blocked.ok) return;
  expect(blocked.reason).toBe('cooling_down');
  expect(blocked.cooldown).toBeGreaterThan(0);
  expect(blocked.cooldown).toBeLessThanOrEqual(90_000);

  expect(
    await otp.verify(challengeId, {
      code: first.code,
      expected: { action: 'setup-2fa', destination: 'f@example.com' },
    }),
  ).toMatchObject({ ok: true, ip: null });
});

test('delete 移除挑战', async () => {
  const { otp } = createOtp();
  const { challengeId } = await otp.create({
    destination: 'g@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  await otp.issue(challengeId);
  await otp.delete(challengeId);
  expect(await otp.view(challengeId)).toBeNull();
});

test('codeLength 可配置', async () => {
  const { otp } = createOtp({ codeLength: 8 });
  const { challengeId } = await otp.create({
    destination: 'h@example.com',
    ip: null,
    payload: { action: 'setup-2fa' },
  });
  const issued = await mustIssue(otp, challengeId);
  expect(issued.code).toMatch(/^\d{8}$/);
});

test('generateCode：默认无前导零，定长且首位 1～9', () => {
  const { otp } = createOtp({ codeLength: 4 });
  const codes = Array.from({ length: 400 }, () => otp['generateCode']());
  expect(codes.every((c) => /^\d{4}$/.test(c))).toBe(true);
  expect(codes.every((c) => !c.startsWith('0'))).toBe(true);
});

test('generateCode：leadingZero 时定长且会产出前导零', () => {
  const { otp } = createOtp({ codeLength: 4, leadingZero: true });
  const codes = Array.from({ length: 400 }, () => otp['generateCode']());
  expect(codes.every((c) => /^\d{4}$/.test(c))).toBe(true);
  // 均匀 0000～9999，约 10% 以 0 开头
  expect(codes.some((c) => c.startsWith('0'))).toBe(true);
  expect(codes.some((c) => !c.startsWith('0'))).toBe(true);
});

test('issue 开启 leadingZero 时可签发前导零码且 verify 通过', async () => {
  const { otp } = createOtp({ leadingZero: true });
  const spy = vitest
    .spyOn(otp as unknown as { generateCode(): string }, 'generateCode')
    .mockReturnValue('000042');
  try {
    const { challengeId } = await otp.create({
      destination: 'pad@example.com',
      ip: null,
      payload: { action: 'setup-2fa' },
    });
    const issued = await mustIssue(otp, challengeId);
    expect(issued.code).toBe('000042');
    expect(
      await otp.verify(challengeId, {
        code: '000042',
        expected: { action: 'setup-2fa', destination: 'pad@example.com' },
      }),
    ).toMatchObject({ ok: true });
  } finally {
    spy.mockRestore();
  }
});

test('cooldown / ttl getter', () => {
  const { otp } = createOtp({ ttl: '5m', cooldown: '30s' });
  expect(otp.ttl).toBe(300_000);
  expect(otp.cooldown).toBe(30_000);
});
