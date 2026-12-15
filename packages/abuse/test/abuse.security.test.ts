import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { internalDestroyServices } from '@aomex/common';
import { setTimeout as delay } from 'node:timers/promises';
import { afterEach, expect, test, vitest } from 'vitest';
import { Abuse } from '../src';
import {
  bumpAndMarkFlow,
  bumpCountFlow,
  type BumpAndMarkResult,
} from '../src/scripts/abuse-flows';

afterEach(async () => {
  await internalDestroyServices();
});

test('bumpCount 并发首击后计数键必有 TTL，不会留下永久键', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const abuse = new Abuse({
    store: cache,
    strategies: [
      {
        strategy: 'ip-abuse',
        reason: 'logout-miss',
        limit: 100,
        window: 60_000,
        blockFor: 60_000,
      },
    ],
  });
  const countKey = 'abuse:count:ip-abuse:logout-miss:1.2.3.4';

  await Promise.all(
    Array.from({ length: 20 }, () => abuse['bumpCount'](countKey, 60_000)),
  );

  expect(await cache.get(countKey)).toBe(20);
  expect(await cache.ttl(countKey)).toBeGreaterThan(0);
});

test('窗口中段并发 bumpCount 不续期', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const abuse = new Abuse({
    store: cache,
    strategies: [
      {
        strategy: 'ip-abuse',
        reason: 'logout-miss',
        limit: 100,
        window: 500,
        blockFor: 60_000,
      },
    ],
  });
  const countKey = 'abuse:count:ip-abuse:logout-miss:mid';

  await abuse['bumpCount'](countKey, 500);
  await delay(80);
  const before = await cache.ttl(countKey);
  expect(before).toBeLessThan(450);

  await Promise.all(Array.from({ length: 10 }, () => abuse['bumpCount'](countKey, 500)));
  await delay(40);
  const after = await cache.ttl(countKey);
  expect(await cache.get(countKey)).toBe(11);
  // 若被错误续期会回到 ~500；fixed 语义下只应继续走低
  expect(after).toBeLessThan(before);
  expect(after).toBeLessThan(450);
});

test('孤儿无 TTL 计数经 bumpCount 后补上窗口', async () => {
  const adapter = new CacheMemoryAdapter();
  const cache = new Caching(adapter);
  await adapter.connect();
  const countKey = 'abuse:orphan-count';
  await adapter.increaseValue(countKey);
  expect(await adapter.ttlKey(countKey)).toBe(-1);

  await new Abuse({
    store: cache,
    strategies: [
      {
        strategy: 'ip-abuse',
        reason: 'logout-miss',
        limit: 10,
        window: 30_000,
        blockFor: 60_000,
      },
    ],
  })['bumpCount'](countKey, 30_000);

  expect(await adapter.ttlKey(countKey)).toBeGreaterThan(0);
  expect(await cache.get(countKey)).toBe(2);
});

test('孤儿无 TTL 时并发 bumpCount 补上窗口且计数累加', async () => {
  const adapter = new CacheMemoryAdapter();
  const cache = new Caching(adapter);
  await adapter.connect();
  const countKey = 'abuse:orphan-concurrent';
  await adapter.increaseValue(countKey);
  expect(await adapter.ttlKey(countKey)).toBe(-1);

  const abuse = new Abuse({
    store: cache,
    strategies: [
      {
        strategy: 'ip-abuse',
        reason: 'logout-miss',
        limit: 100,
        window: 30_000,
        blockFor: 60_000,
      },
    ],
  });

  await Promise.all(
    Array.from({ length: 15 }, () => abuse['bumpCount'](countKey, 30_000)),
  );

  expect(await cache.get(countKey)).toBe(16);
  expect(await adapter.ttlKey(countKey)).toBeGreaterThan(0);
});

test('bumpAndMark 并发满额时仅一方 marked=true', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const onBanUser = vitest.fn();
  const abuse = new Abuse({
    store: cache,
    strategies: [
      {
        strategy: 'user-abuse',
        reason: 'order-probe',
        limit: 1,
        window: 60_000,
      },
    ],
    onBanUser,
  });

  await Promise.all([
    abuse.userAbuse(1, 'order-probe'),
    abuse.userAbuse(1, 'order-probe'),
    abuse.userAbuse(1, 'order-probe'),
    abuse.userAbuse(1, 'order-probe'),
  ]);

  expect(onBanUser).toHaveBeenCalledTimes(1);
  const hookKey = 'abuse:hook:user-abuse:order-probe:1';
  const countKey = 'abuse:count:user-abuse:order-probe:1';
  expect(await cache.exists(hookKey)).toBe(true);
  expect(await cache.ttl(hookKey)).toBeGreaterThan(0);
  expect(await cache.ttl(countKey)).toBeGreaterThan(0);
});

test('limit>1 时并发撞线：计数正确且 onBanUser 只一次', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const onBanUser = vitest.fn();
  const abuse = new Abuse({
    store: cache,
    strategies: [
      {
        strategy: 'user-abuse',
        reason: 'order-probe',
        limit: 3,
        window: 60_000,
      },
    ],
    onBanUser,
  });

  await Promise.all(Array.from({ length: 12 }, () => abuse.userAbuse(42, 'order-probe')));

  expect(onBanUser).toHaveBeenCalledTimes(1);
  expect(onBanUser).toHaveBeenCalledWith(42, 'order-probe', {
    count: expect.any(Number),
    limit: 3,
    banFor: undefined,
  });
  const banCount = onBanUser.mock.calls[0]![2].count as number;
  expect(banCount).toBeGreaterThanOrEqual(3);
  expect(banCount).toBeLessThanOrEqual(12);
  expect(await cache.get('abuse:count:user-abuse:order-probe:42')).toBe(12);
  expect(await cache.exists('abuse:hook:user-abuse:order-probe:42')).toBe(true);
});

test('hook TTL 对齐计数剩余时间，不会用整窗覆盖已走过的窗口', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const abuse = new Abuse({
    store: cache,
    strategies: [
      {
        strategy: 'user-abuse',
        reason: 'order-probe',
        limit: 2,
        window: 60_000,
      },
    ],
    onBanUser: async () => {},
  });

  await abuse.userAbuse(3, 'order-probe');
  const countKey = 'abuse:count:user-abuse:order-probe:3';
  // 人为缩短计数剩余 TTL，模拟窗口已过半
  await cache.expire(countKey, 8_000);

  await abuse.userAbuse(3, 'order-probe');
  const hookTtl = await cache.ttl('abuse:hook:user-abuse:order-probe:3');
  expect(hookTtl).toBeGreaterThan(0);
  expect(hookTtl).toBeLessThanOrEqual(8_000);
});

test('bumpCountFlow / bumpAndMarkFlow 直接跑通内存适配器', async () => {
  const cache = new Caching(new CacheMemoryAdapter());

  expect(
    Number(await cache.atomic(bumpCountFlow, { count: 'c1' }, { windowMs: 5_000 })),
  ).toBe(1);
  expect(await cache.ttl('c1')).toBeGreaterThan(0);

  const first = JSON.parse(
    await cache.atomic(
      bumpAndMarkFlow,
      { count: 'c2', hook: 'h2' },
      { windowMs: 5_000, limit: 2 },
    ),
  );
  expect(first).toEqual({ count: 1, marked: false });
  expect(await cache.exists('h2')).toBe(false);

  const second = JSON.parse(
    await cache.atomic(
      bumpAndMarkFlow,
      { count: 'c2', hook: 'h2' },
      { windowMs: 5_000, limit: 2 },
    ),
  );
  expect(second).toEqual({ count: 2, marked: true });
  expect(await cache.exists('h2')).toBe(true);

  const third = JSON.parse(
    await cache.atomic(
      bumpAndMarkFlow,
      { count: 'c2', hook: 'h2' },
      { windowMs: 5_000, limit: 2 },
    ),
  );
  expect(third).toEqual({ count: 3, marked: false });
});

test('bumpAndMarkFlow 并发撞线时返回值恰好一个 marked=true', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const keys = { count: 'c-race', hook: 'h-race' };
  const argv = { windowMs: 10_000, limit: 3 };

  const results = await Promise.all(
    Array.from({ length: 10 }, async () => {
      const raw = await cache.atomic(bumpAndMarkFlow, keys, argv);
      return JSON.parse(raw) as BumpAndMarkResult;
    }),
  );

  expect(results.map((r) => r.count).sort((a, b) => a - b)).toEqual([
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  ]);
  expect(results.filter((r) => r.marked === true)).toHaveLength(1);
  const winner = results.find((r) => r.marked)!;
  expect(winner.count).toBeGreaterThanOrEqual(3);
  expect(await cache.get('c-race')).toBe(10);
  expect(await cache.exists('h-race')).toBe(true);
});
