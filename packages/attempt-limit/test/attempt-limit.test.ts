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

test('构造：负数时长与非有限 limit 抛错', () => {
  const store = new Caching(new CacheMemoryAdapter());
  expect(
    () =>
      new AttemptLimit({
        store,
        limit: -1,
        window: { mode: 'fixed', duration: '1m' },
        lockout: '1m',
      }),
  ).toThrow(/limit/);
  expect(
    () =>
      new AttemptLimit({
        store,
        limit: Number.NaN,
        window: { mode: 'fixed', duration: '1m' },
        lockout: '1m',
      }),
  ).toThrow(/limit/);
  expect(
    () =>
      new AttemptLimit({
        store,
        limit: Number.POSITIVE_INFINITY,
        window: { mode: 'fixed', duration: '1m' },
        lockout: '1m',
      }),
  ).toThrow(/limit/);
  expect(
    () =>
      new AttemptLimit({
        store,
        limit: 3,
        window: { mode: 'fixed', duration: -1 },
        lockout: '1m',
      }),
  ).toThrow();
  expect(
    () =>
      new AttemptLimit({
        store,
        limit: 3,
        window: { mode: 'fixed', duration: '1m' },
        lockout: -1,
      }),
  ).toThrow();
});

test('构造：非法 limit / window / lockout / mode 抛错', () => {
  const store = new Caching(new CacheMemoryAdapter());
  expect(
    () =>
      new AttemptLimit({
        store,
        limit: 0,
        window: { mode: 'fixed', duration: '1m' },
        lockout: '1m',
      }),
  ).toThrow(/limit/);
  expect(
    () =>
      new AttemptLimit({
        store,
        limit: 1.5,
        window: { mode: 'fixed', duration: '1m' },
        lockout: '1m',
      }),
  ).toThrow(/limit/);
  expect(
    () =>
      new AttemptLimit({
        store,
        limit: 3,
        window: { mode: 'fixed', duration: 0 },
        lockout: '1m',
      }),
  ).toThrow(/window/);
  expect(
    () =>
      new AttemptLimit({
        store,
        limit: 3,
        window: { mode: 'fixed', duration: '1m' },
        lockout: 0,
      }),
  ).toThrow(/lockout/);
  expect(
    () =>
      new AttemptLimit({
        store,
        limit: 3,
        window: { mode: 'nope' as 'fixed', duration: '1m' },
        lockout: '1m',
      }),
  ).toThrow(/window\.mode/);
});

test('小数毫秒向上取整，consume 能写入窗口与 lockout', async () => {
  const store = new Caching(new CacheMemoryAdapter());
  const fractional = new AttemptLimit({
    store,
    limit: 1,
    window: { mode: 'fixed', duration: 1.5 },
    lockout: '1.5ms',
  });
  expect(fractional['windowMs']).toBe(2);
  expect(fractional['lockoutMs']).toBe(2);

  const subMs = new AttemptLimit({
    store,
    limit: 1,
    window: { mode: 'sliding', duration: 0.4 },
    lockout: '0.2ms',
  });
  expect(subMs['windowMs']).toBe(1);
  expect(subMs['lockoutMs']).toBe(1);

  const hours = new AttemptLimit({
    store,
    limit: 1,
    window: { mode: 'fixed', duration: '1.5 hours' },
    lockout: '30s',
  });
  expect(hours['windowMs']).toBe(5_400_000);

  const { cache, attempts } = createLimit({
    limit: 2,
    window: { mode: 'fixed', duration: 10_000.2 },
    lockout: 30_000.4,
  });
  expect(attempts['windowMs']).toBe(10_001);
  expect(attempts['lockoutMs']).toBe(30_001);
  expect(await attempts.consume('frac')).toEqual({
    allowed: true,
    remaining: 1,
    count: 1,
  });
  expect(await cache.get(attempts['countKey']('frac'))).toBe(1);

  expect(await attempts.consume('frac')).toEqual({
    allowed: true,
    remaining: 0,
    count: 2,
  });
  const lockTtl = await cache.ttl(attempts['lockoutKey']('frac'));
  expect(lockTtl).toBeGreaterThan(0);
  expect(lockTtl).toBeLessThanOrEqual(30_001);

  const denied = await attempts.consume('frac');
  expect(denied.allowed).toBe(false);
  if (denied.allowed) return;
  expect(denied.retryAfter).toBeGreaterThan(0);
  expect(denied.retryAfter).toBeLessThanOrEqual(30_001);
});

test('空或纯空白 key 抛错', async () => {
  const { attempts } = createLimit();
  for (const key of ['', '   ', '\t']) {
    await expect(attempts.consume(key)).rejects.toThrow(/key/);
    await expect(attempts.clear(key)).rejects.toThrow(/key/);
  }
});

test('consume 累加 remaining / count', async () => {
  const { attempts } = createLimit({ limit: 3 });
  expect(await attempts['readCount']('user@x.com')).toBe(0);
  expect(await attempts.consume('user@x.com')).toEqual({
    allowed: true,
    remaining: 2,
    count: 1,
  });
  expect(await attempts.consume('user@x.com')).toEqual({
    allowed: true,
    remaining: 1,
    count: 2,
  });
  expect(await attempts['readCount']('user@x.com')).toBe(2);
});

test('最后一次 consume 仍允许比对，同时写入 lockout', async () => {
  const onLock = vitest.fn();
  const { attempts } = createLimit({ limit: 2, lockout: '30s', onLock });
  expect(await attempts.consume('a')).toEqual({
    allowed: true,
    remaining: 1,
    count: 1,
  });
  const last = await attempts.consume('a');
  expect(last).toEqual({ allowed: true, remaining: 0, count: 2 });
  expect(onLock).toHaveBeenCalledTimes(1);
  expect(onLock).toHaveBeenCalledWith('a', { count: 2, lockoutMs: 30_000 });

  const blocked = await attempts['lockoutResult']('a');
  expect(blocked).toMatchObject({ allowed: false });
  if (!blocked || blocked.allowed) return;
  expect(blocked.retryAfter).toBeGreaterThan(0);
  expect(blocked.retryAfter).toBeLessThanOrEqual(30_000);

  expect(await attempts.consume('a')).toMatchObject({ allowed: false });
  expect(onLock).toHaveBeenCalledTimes(1);
});

test('clear 清除计数；成功路径可再试', async () => {
  const { attempts } = createLimit({ limit: 2 });
  await attempts.consume('b');
  await attempts.clear('b');
  expect(await attempts['readCount']('b')).toBe(0);
  expect(await attempts['lockoutResult']('b')).toBeNull();
  expect(await attempts.consume('b')).toEqual({
    allowed: true,
    remaining: 1,
    count: 1,
  });
});

test('最后一次消耗成功 clear：解除 lockout', async () => {
  const { cache, attempts } = createLimit({ limit: 1, lockout: '1h' });
  expect(await attempts.consume('c')).toEqual({
    allowed: true,
    remaining: 0,
    count: 1,
  });
  await attempts.clear('c');
  expect(await cache.get(attempts['lockoutKey']('c'))).toBeNull();
  expect(await attempts['readCount']('c')).toBe(0);
  expect(await attempts.consume('c')).toEqual({
    allowed: true,
    remaining: 0,
    count: 1,
  });
});

test('fixed：窗口内不续期；到期后计数清零', async () => {
  const { attempts } = createLimit({
    limit: 5,
    window: { mode: 'fixed', duration: 80 },
    lockout: '1m',
  });
  await attempts.consume('fixed-user');
  await delay(30);
  await attempts.consume('fixed-user');
  expect(await attempts['readCount']('fixed-user')).toBe(2);
  await delay(70);
  expect(await attempts['readCount']('fixed-user')).toBe(0);
});

test('sliding：每次 consume 续期，持续消耗则不过期', async () => {
  const { attempts } = createLimit({
    limit: 10,
    window: { mode: 'sliding', duration: 80 },
    lockout: '1m',
  });
  await attempts.consume('slide');
  await delay(40);
  await attempts.consume('slide');
  await delay(40);
  await attempts.consume('slide');
  expect(await attempts['readCount']('slide')).toBe(3);
  await delay(100);
  expect(await attempts['readCount']('slide')).toBe(0);
});

test('不同 key 彼此隔离', async () => {
  const { attempts } = createLimit({ limit: 1, lockout: '1m' });
  expect(await attempts.consume('k1')).toMatchObject({ allowed: true, remaining: 0 });
  expect(await attempts['readCount']('k2')).toBe(0);
  expect(await attempts.consume('k2')).toEqual({
    allowed: true,
    remaining: 0,
    count: 1,
  });
});

test('keyPrefix 隔离', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const a = new AttemptLimit({
    store: cache,
    limit: 1,
    window: { mode: 'fixed', duration: '1m' },
    lockout: '1m',
    keyPrefix: 'tenant-a',
  });
  const b = new AttemptLimit({
    store: cache,
    limit: 1,
    window: { mode: 'fixed', duration: '1m' },
    lockout: '1m',
    keyPrefix: 'tenant-b',
  });
  expect(await a.consume('same')).toMatchObject({ allowed: true, remaining: 0 });
  expect(await b['readCount']('same')).toBe(0);
  expect(await b.consume('same')).toEqual({
    allowed: true,
    remaining: 0,
    count: 1,
  });
});

test('并发 consume：最多 limit 路 allowed，onLock 仅一次', async () => {
  const onLock = vitest.fn();
  const limit = 3;
  const { attempts } = createLimit({ limit, lockout: '1m', onLock });
  const results = await Promise.all(
    Array.from({ length: 40 }, () => attempts.consume('burst')),
  );
  expect(results.filter((item) => item.allowed)).toHaveLength(limit);
  expect(results.filter((item) => !item.allowed)).toHaveLength(40 - limit);
  expect(onLock).toHaveBeenCalledTimes(1);
});

test('lockout 过期后计数一并消失，可再试', async () => {
  const { cache, attempts } = createLimit({ limit: 1, lockout: 50 });
  expect(await attempts.consume('exp')).toMatchObject({ allowed: true, remaining: 0 });
  expect(await attempts.consume('exp')).toMatchObject({ allowed: false });
  await delay(80);
  expect(await cache.get(attempts['countKey']('exp'))).toBeNull();
  expect(await cache.get(attempts['lockoutKey']('exp'))).toBeNull();
  expect(await attempts['readCount']('exp')).toBe(0);
  expect(await attempts.consume('exp')).toMatchObject({ allowed: true, remaining: 0 });
});

test('并发：超出 limit 的请求不得放行，onLock 仅一次', async () => {
  const onLock = vitest.fn();
  const cache = new Caching(new CacheMemoryAdapter());
  const attempts = new AttemptLimit({
    store: cache,
    limit: 1,
    window: { mode: 'fixed', duration: '10m' },
    lockout: '1m',
    onLock,
  });

  const results = await Promise.all([
    attempts.consume('race'),
    attempts.consume('race'),
    attempts.consume('race'),
  ]);
  expect(results.filter((item) => item.allowed)).toHaveLength(1);
  expect(results.filter((item) => !item.allowed)).toHaveLength(2);
  // 原子脚本在已封禁时直接拒绝，不再 incr；计数停在撞线值
  expect(await cache.get(attempts['countKey']('race'))).toBe(1);
  expect(onLock).toHaveBeenCalledTimes(1);
});
