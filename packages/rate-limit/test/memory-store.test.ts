import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { expect, test } from 'vitest';
import { getAndSet } from '../src/scripts/get-and-set';
import sleep from 'sleep-promise';

test('输出', async () => {
  const store = new Caching(new CacheMemoryAdapter());
  const result = await getAndSet(store, { key: 'foo', limit: 10, window: 100 });
  expect(Object.keys(result)).toMatchInlineSnapshot(`
    [
      "key",
      "remaining",
      "resetAt",
    ]
  `);
});

test('根据ID寻找', async () => {
  const store = new Caching(new CacheMemoryAdapter());
  await expect(
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
  ).resolves.toHaveProperty('remaining', 10);
  await expect(
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
  ).resolves.toHaveProperty('remaining', 9);

  await expect(
    getAndSet(store, { key: 'bar', limit: 10, window: 100 }),
  ).resolves.toHaveProperty('remaining', 10);
  await expect(
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
  ).resolves.toHaveProperty('remaining', 8);
});

test('并发', async () => {
  const store = new Caching(new CacheMemoryAdapter());
  const result = await Promise.all([
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
  ]);

  expect(result.map((item) => item.remaining)).toStrictEqual([10, 9, 8, 7, 6]);
});

test('过期自动重置剩余次数', async () => {
  const store = new Caching(new CacheMemoryAdapter());
  await expect(
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
  ).resolves.toHaveProperty('remaining', 10);
  await expect(
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
  ).resolves.toHaveProperty('remaining', 9);

  await sleep(150);
  await expect(
    getAndSet(store, { key: 'foo', limit: 10, window: 100 }),
  ).resolves.toHaveProperty('remaining', 10);
});

test('超过次数后，延长重置次数', async () => {
  const store = new Caching(new CacheMemoryAdapter());
  const { resetAt: resetAt1 } = await getAndSet(store, {
    key: 'foo',
    limit: 2,
    window: 2000,
  });
  await sleep(200);
  const { resetAt: resetAt2 } = await getAndSet(store, {
    key: 'foo',
    limit: 2,
    window: 2000,
  });
  const { resetAt: resetAt3 } = await getAndSet(store, {
    key: 'foo',
    limit: 2,
    window: 2000,
  });
  const { resetAt: resetAt4 } = await getAndSet(store, {
    key: 'foo',
    limit: 2,
    window: 2000,
  });
  expect(resetAt1).toBe(resetAt2);
  expect(resetAt3).toBeGreaterThan(resetAt2);
  expect(resetAt4).toBeGreaterThan(resetAt3);
});

test('同一 Caching 上 atomic 限流可清空后重置', async () => {
  const store = new Caching(new CacheMemoryAdapter());
  await getAndSet(store, { key: 'foo', limit: 10, window: 1000 });
  await expect(
    getAndSet(store, { key: 'foo', limit: 10, window: 1000 }),
  ).resolves.toHaveProperty('remaining', 9);
  await store.deleteAll();
  await expect(
    getAndSet(store, { key: 'foo', limit: 10, window: 1000 }),
  ).resolves.toHaveProperty('remaining', 10);
});
