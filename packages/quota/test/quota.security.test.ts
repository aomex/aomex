import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import { Quota } from '../src';
import { readHashField, writeHashField } from './hash-access';

test('usage 只读，不创建键、不改计数', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const quota = new Quota({
    store: cache,
    limit: 3,
    window: { mode: 'relative', duration: '10m' },
  });
  expect(await quota.usage('fresh')).toEqual({
    count: 0,
    remaining: 3,
    resetAfter: 0,
  });
  expect(await cache.get(quota['resolveConsumeTarget']('fresh').cacheKey)).toBeNull();

  await quota.consume('fresh');
  const key = quota['resolveConsumeTarget']('fresh').cacheKey;
  const before = await readHashField(cache, key, 'count');
  expect(await quota.usage('fresh')).toMatchObject({ count: 1, remaining: 2 });
  expect(await quota.usage('fresh')).toMatchObject({ count: 1, remaining: 2 });
  expect(await readHashField(cache, key, 'count')).toBe(before);
});

test('原始 key 不进入缓存键，仅 sha256 摘要', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const quota = new Quota({
    store: cache,
    limit: 2,
    window: { mode: 'relative', duration: '1m' },
  });
  const raw = 'user:../evil:邮箱@x.com';
  await quota.consume(raw);
  const countKey = String(quota['resolveConsumeTarget'](raw).cacheKey);
  expect(countKey).not.toContain(raw);
  expect(countKey).not.toContain('../');
  expect(countKey).not.toContain('@');
  const digest = createHash('sha256').update(raw).digest('hex');
  expect(countKey).toBe(`quota:${digest}`);
  expect(countKey).toMatch(/^quota:[a-f0-9]{64}$/);
});

test('calendar 桶由服务端写入 hash，不受调用方注入进缓存键', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const quota = new Quota({
    store: cache,
    limit: 1,
    window: { mode: 'calendar', unit: 'day', timeZone: 'UTC' },
  });
  const injected = 'user:2020-01-01';
  await quota.consume(injected);
  const target = quota['resolveConsumeTarget'](injected);
  const countKey = String(target.cacheKey);
  expect(countKey).not.toContain('2020-01-01');
  expect(countKey).toMatch(/^quota:[a-f0-9]{64}:day:UTC$/);
  expect(await readHashField(cache, target.cacheKey, 'bucket')).toBe(target.bucketStart);
});

test('key 中的空字节与换行不会进入缓存键', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const quota = new Quota({
    store: cache,
    limit: 1,
    window: { mode: 'relative', duration: '1m' },
  });
  const raw = 'user\0admin\nroot';
  await quota.consume(raw);
  const countKey = String(quota['resolveConsumeTarget'](raw).cacheKey);
  expect(countKey).not.toContain('\0');
  expect(countKey).not.toContain('\n');
  expect(countKey).toBe(`quota:${createHash('sha256').update(raw).digest('hex')}`);
});

test('负数存量计数会被抬回 0，不能凭空多出额度', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const quota = new Quota({
    store: cache,
    limit: 2,
    window: { mode: 'relative', duration: '10m' },
  });
  const key = quota['resolveConsumeTarget']('neg').cacheKey;
  await writeHashField(cache, key, 'count', '-50', 600_000);
  expect(await quota.consume('neg')).toMatchObject({
    allowed: true,
    remaining: 1,
    count: 1,
  });
  expect(await readHashField(cache, key, 'count')).toBe(1);
  expect(await quota.consume('neg')).toMatchObject({
    allowed: true,
    remaining: 0,
    count: 2,
  });
  expect(await quota.consume('neg')).toMatchObject({ allowed: false });
  expect(await readHashField(cache, key, 'count')).toBe(2);
});

test('已超过 limit 的存量计数拒绝且不改写', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const quota = new Quota({
    store: cache,
    limit: 2,
    window: { mode: 'relative', duration: '10m' },
  });
  const key = quota['resolveConsumeTarget']('over').cacheKey;
  await writeHashField(cache, key, 'count', '9', 600_000);
  expect(await quota.consume('over')).toMatchObject({ allowed: false });
  expect(await readHashField(cache, key, 'count')).toBe(9);
});

test('非数字存量计数失败且不改写', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const quota = new Quota({
    store: cache,
    limit: 2,
    window: { mode: 'relative', duration: '10m' },
  });
  const key = quota['resolveConsumeTarget']('bad').cacheKey;
  await writeHashField(cache, key, 'count', 'nope', 600_000);
  await expect(quota.consume('bad')).rejects.toThrow();
  expect(await readHashField(cache, key, 'count')).toBe('nope');
});

test('calendar hour 与 day 不共用桶', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const hour = new Quota({
    store: cache,
    limit: 1,
    window: { mode: 'calendar', unit: 'hour', timeZone: 'UTC' },
  });
  const day = new Quota({
    store: cache,
    limit: 1,
    window: { mode: 'calendar', unit: 'day', timeZone: 'UTC' },
  });
  expect(await hour.consume('same')).toMatchObject({ allowed: true });
  expect(await day.consume('same')).toMatchObject({ allowed: true });
  expect(String(hour['resolveConsumeTarget']('same').cacheKey)).not.toBe(
    String(day['resolveConsumeTarget']('same').cacheKey),
  );
  expect(await hour.consume('same')).toMatchObject({ allowed: false });
  expect(await day.consume('same')).toMatchObject({ allowed: false });
});

test('同一张退还凭证并发调用只减一次', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const quota = new Quota({
    store: cache,
    limit: 5,
    window: { mode: 'relative', duration: '10m' },
  });
  const gate = await quota.consume('once', 1);
  if (!gate.allowed) throw new Error('expected allowed');
  await quota.consume('once', 1);
  await Promise.all([gate.refund(), gate.refund(), gate.refund()]);
  expect(
    await readHashField(cache, quota['resolveConsumeTarget']('once').cacheKey, 'count'),
  ).toBe(1);
});

test('满额拒绝不再累加', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const quota = new Quota({
    store: cache,
    limit: 2,
    window: { mode: 'relative', duration: '10m' },
  });
  await quota.consume('k');
  await quota.consume('k');
  const key = quota['resolveConsumeTarget']('k').cacheKey;
  const frozen = await readHashField(cache, key, 'count');
  expect(frozen).toBe(2);
  const denied = await quota.consume('k');
  expect(denied.allowed).toBe(false);
  expect(await readHashField(cache, key, 'count')).toBe(frozen);
});
