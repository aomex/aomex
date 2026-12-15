import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { setTimeout as delay } from 'node:timers/promises';
import { expect, test, vitest } from 'vitest';
import { AttemptLimit } from '../src';
import type { AttemptLimitOptions } from '../src';

function createLimit(overrides?: Partial<AttemptLimitOptions>) {
  const cache = new Caching(new CacheMemoryAdapter());
  const attempts = new AttemptLimit({
    store: cache,
    limit: 3,
    window: { mode: 'fixed', duration: '10m' },
    lockout: '1m',
    ...overrides,
  });
  return { cache, attempts };
}

test('check 不改写计数，重复调用结果稳定', async () => {
  const { cache, attempts } = createLimit({ limit: 3 });
  await attempts.consume('user@x.com');
  const countKey = attempts['countKey']('user@x.com');
  const before = await cache.get(countKey);
  const first = await attempts.check('user@x.com');
  const second = await attempts.check('user@x.com');
  expect(first).toEqual({ allowed: true, remaining: 2, count: 1 });
  expect(second).toEqual(first);
  expect(await cache.get(countKey)).toBe(before);
});

test('无锁但计数已达上限：check 不删除，consume 重新封禁', async () => {
  const { cache, attempts } = createLimit({ limit: 2, lockout: '1m' });
  const countKey = attempts['countKey']('stale');
  await cache.set(countKey, 2, '10m');
  expect(await attempts.check('stale')).toEqual({
    allowed: true,
    remaining: 0,
    count: 2,
  });
  expect(await cache.get(countKey)).toBe(2);
  expect(await attempts.consume('stale')).toMatchObject({ allowed: false });
  expect(await cache.ttl(attempts['lockoutKey']('stale'))).toBeGreaterThan(0);
});

test('封禁中的 consume / check 不再累加，拒绝体不含剩余次数', async () => {
  const { cache, attempts } = createLimit({ limit: 1, lockout: '30s' });
  expect(await attempts.consume('locked')).toEqual({
    allowed: true,
    remaining: 0,
    count: 1,
  });
  const countKey = attempts['countKey']('locked');
  const frozen = await cache.get(countKey);
  const denied = await attempts.consume('locked');
  expect(denied).toEqual({
    allowed: false,
    retryAfter: expect.any(Number),
  });
  expect(denied).not.toHaveProperty('count');
  expect(denied).not.toHaveProperty('remaining');
  if (denied.allowed) return;
  expect(denied.retryAfter).toBeGreaterThan(0);
  expect(denied.retryAfter).toBeLessThanOrEqual(30_000);
  expect(await cache.get(countKey)).toBe(frozen);

  const preview = await attempts.check('locked');
  expect(preview).not.toHaveProperty('count');
  expect(await cache.get(countKey)).toBe(frozen);
});

test('封禁期间保留计数，并与 lockout 同时到期', async () => {
  const { cache, attempts } = createLimit({
    limit: 1,
    lockout: '1m',
    window: { mode: 'fixed', duration: '10m' },
  });
  await attempts.consume('keep');
  const countTtl = await cache.ttl(attempts['countKey']('keep'));
  const lockTtl = await cache.ttl(attempts['lockoutKey']('keep'));
  expect(await cache.get(attempts['countKey']('keep'))).toBe(1);
  expect(countTtl).toBeGreaterThan(50_000);
  expect(countTtl).toBeLessThanOrEqual(60_000);
  expect(Math.abs(countTtl - lockTtl)).toBeLessThan(1_000);
});

test('无 TTL 的 lockout 键按封禁处理，且不消耗额度', async () => {
  const { cache, attempts } = createLimit({ limit: 2, lockout: '45s' });
  await cache.set(attempts['lockoutKey']('nottl'), '1');
  expect(await cache.ttl(attempts['lockoutKey']('nottl'))).toBe(-1);
  const gate = await attempts.consume('nottl');
  expect(gate).toMatchObject({ allowed: false, retryAfter: 45_000 });
  expect(await cache.get(attempts['countKey']('nottl'))).toBeNull();
  expect(await attempts.check('nottl')).toMatchObject({ allowed: false });
});

test('封禁期内计数被清掉后，新的 consume 仍然拒绝', async () => {
  const { cache, attempts } = createLimit({ limit: 3, lockout: '1m' });
  await attempts.consume('wiped');
  await attempts.consume('wiped');
  await attempts.consume('wiped');
  await cache.delete(attempts['countKey']('wiped'));
  const gate = await attempts.consume('wiped');
  expect(gate.allowed).toBe(false);
  expect(await cache.get(attempts['countKey']('wiped'))).toBeNull();
});

test('并发分到 limit 以内的请求均放行，计数与锁 TTL 对齐', async () => {
  const { cache, attempts } = createLimit({ limit: 2, lockout: '1m' });
  const results = await Promise.all([attempts.consume('fair'), attempts.consume('fair')]);
  expect(results.filter((item) => item.allowed)).toHaveLength(2);
  const counts = results.flatMap((item) => (item.allowed ? [item.count] : []));
  expect(counts.sort()).toEqual([1, 2]);

  const countTtl = await cache.ttl(attempts['countKey']('fair'));
  const lockTtl = await cache.ttl(attempts['lockoutKey']('fair'));
  expect(countTtl).toBeGreaterThan(30_000);
  expect(countTtl).toBeLessThanOrEqual(60_000);
  expect(Math.abs(countTtl - lockTtl)).toBeLessThan(1_000);
});

test('consume 热路径仅一次 atomic 往返', async () => {
  const { cache, attempts } = createLimit({ limit: 5 });
  const spy = vitest.spyOn(cache, 'atomic');
  await attempts.consume('once');
  expect(spy).toHaveBeenCalledTimes(1);
  spy.mockRestore();
});

test('onLock 抛错时仍返回已生效的放行结果', async () => {
  const onLock = vitest.fn(async () => {
    throw new Error('hook failed');
  });
  const { cache, attempts } = createLimit({ limit: 1, lockout: '30s', onLock });
  await expect(attempts.consume('a')).resolves.toEqual({
    allowed: true,
    remaining: 0,
    count: 1,
  });
  expect(onLock).toHaveBeenCalledTimes(1);
  expect(onLock).toHaveBeenCalledWith('a', { count: 1, lockoutMs: 30_000 });
  expect(await cache.ttl(attempts['lockoutKey']('a'))).toBeGreaterThan(0);

  const denied = await attempts.consume('a');
  expect(denied.allowed).toBe(false);
  if (denied.allowed) return;
  expect(denied.retryAfter).toBeGreaterThan(0);
  expect(denied.retryAfter).toBeLessThanOrEqual(30_000);
  expect(onLock).toHaveBeenCalledTimes(1);
});

test('拒绝分支上 onLock 抛错仍返回 retryAfter', async () => {
  const onLock = vitest.fn(() => {
    throw new Error('hook failed');
  });
  const { cache, attempts } = createLimit({ limit: 2, lockout: '30s', onLock });
  await cache.set(attempts['countKey']('stale'), 2, '10m');
  const denied = await attempts.consume('stale');
  expect(denied.allowed).toBe(false);
  if (denied.allowed) return;
  expect(denied.retryAfter).toBeGreaterThan(0);
  expect(denied.retryAfter).toBeLessThanOrEqual(30_000);
  expect(onLock).toHaveBeenCalledTimes(1);
  expect(onLock).toHaveBeenCalledWith('stale', { count: 3, lockoutMs: 30_000 });
  expect(await cache.get(attempts['countKey']('stale'))).toBe(3);
  expect(await cache.ttl(attempts['lockoutKey']('stale'))).toBeGreaterThan(0);
});

test('atomic 返回非法载荷时抛错且不触发 onLock', async () => {
  const onLock = vitest.fn();
  const { cache, attempts } = createLimit({ limit: 2, onLock });
  const spy = vitest.spyOn(cache, 'atomic').mockResolvedValue('{not-json');
  await expect(attempts.consume('bad')).rejects.toThrow(/无法解析|unparseable/i);
  expect(onLock).not.toHaveBeenCalled();
  spy.mockResolvedValue(JSON.stringify({ allowed: true }));
  await expect(attempts.consume('bad')).rejects.toThrow(/无法解析|unparseable/i);
  spy.mockRestore();
});

test('不可读计数不会被当成一次成功放行', async () => {
  const { cache, attempts } = createLimit({ limit: 3 });
  const countKey = attempts['countKey']('bad');
  await cache.set(countKey, 'nope', '10m');
  expect(await attempts.check('bad')).toEqual({
    allowed: true,
    remaining: 3,
    count: 0,
  });
  await expect(attempts.consume('bad')).rejects.toThrow();
  expect(await cache.get(countKey)).toBe('nope');
});

test('原始 key 被摘要，特殊字符不能拼进缓存键或串到别的主体', async () => {
  const { attempts } = createLimit();
  const raw = 'user@x.com';
  const countKey = String(attempts['countKey'](raw));
  expect(countKey).toBe(`attempt-limit:count:${attempts['digestKey'](raw)}`);
  expect(countKey).not.toContain(raw);
  expect(countKey).toMatch(/^attempt-limit:count:[a-f0-9]{64}$/);

  const weird = 'a:b/../\0\n<script>';
  expect(String(attempts['countKey'](weird))).not.toContain('..');
  expect(String(attempts['countKey'](weird))).not.toContain('\0');
  await attempts.consume(weird);
  expect(await attempts.check('a:b/../')).toMatchObject({ count: 0, remaining: 3 });
  expect(await attempts.check(weird)).toMatchObject({ count: 1, remaining: 2 });
});

test('不 trim 业务 key：前后空白与原值相互隔离', async () => {
  const { attempts } = createLimit({ limit: 2 });
  await attempts.consume('a');
  expect(await attempts.check(' a')).toEqual({
    allowed: true,
    remaining: 2,
    count: 0,
  });
  expect(await attempts.check('a ')).toEqual({
    allowed: true,
    remaining: 2,
    count: 0,
  });
  expect(await attempts.check('a')).toMatchObject({ count: 1 });
});

test('fixed 窗口不因后续 consume 续期', async () => {
  const { cache, attempts } = createLimit({
    limit: 5,
    window: { mode: 'fixed', duration: 500 },
    lockout: '1m',
  });
  await attempts.consume('fixed');
  const countKey = attempts['countKey']('fixed');
  const before = await cache.ttl(countKey);
  await delay(40);
  await attempts.consume('fixed');
  const after = await cache.ttl(countKey);
  expect(after).toBeLessThan(before);
  expect(before - after).toBeGreaterThanOrEqual(30);
});

test('sliding 每次 consume 把计数 TTL 拨回窗口', async () => {
  const { cache, attempts } = createLimit({
    limit: 5,
    window: { mode: 'sliding', duration: 300 },
    lockout: '1m',
  });
  await attempts.consume('slide');
  const countKey = attempts['countKey']('slide');
  await delay(80);
  const before = await cache.ttl(countKey);
  await attempts.consume('slide');
  const after = await cache.ttl(countKey);
  expect(before).toBeLessThan(250);
  expect(after).toBeGreaterThan(before);
  expect(after).toBeLessThanOrEqual(300);
});
