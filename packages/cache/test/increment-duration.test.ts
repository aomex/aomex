import { describe, expect, test } from 'vitest';
import sleep from 'sleep-promise';
import { adapterMatrix } from './helper/adapter-matrix';

const caches = adapterMatrix('aomex-cache-incr-ttl-');

describe.each(caches)('increment durationOnCreate (%s)', (_name, createCache) => {
  test('首次加一写入 TTL，再次加一不刷新', async () => {
    const cache = createCache();
    await expect(cache.increment('foo', { durationOnCreate: 5_000 })).resolves.toBe(1);
    const firstTtl = await cache.ttl('foo');
    expect(firstTtl).toBeGreaterThan(3_000);
    expect(firstTtl).toBeLessThanOrEqual(5_000);

    await sleep(50);
    await expect(cache.increment('foo', { durationOnCreate: 60_000 })).resolves.toBe(2);
    const secondTtl = await cache.ttl('foo');
    expect(secondTtl).toBeGreaterThan(3_000);
    expect(secondTtl).toBeLessThanOrEqual(firstTtl);
    await expect(cache.get('foo')).resolves.toBe(2);
  });

  test('不传 durationOnCreate 时新建键没有 TTL', async () => {
    const cache = createCache();
    await expect(cache.increment('foo')).resolves.toBe(1);
    await expect(cache.ttl('foo')).resolves.toBe(-1);
  });

  test('已有值为 0 时加一到 1 会写入 TTL', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '0');
    await expect(cache.increment('foo', { durationOnCreate: 5_000 })).resolves.toBe(1);
    await expect(cache.ttl('foo')).resolves.toBeGreaterThan(3_000);
  });

  test('已有值不是从 0 到 1 时不改 TTL', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '5');
    await expect(cache.ttl('foo')).resolves.toBe(-1);
    await expect(cache.increment('foo', { durationOnCreate: 5_000 })).resolves.toBe(6);
    await expect(cache.ttl('foo')).resolves.toBe(-1);
  });

  test('已有 TTL 的键加一到非 1 时保留原 TTL', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '1', 5_000);
    await expect(cache.increment('foo', { durationOnCreate: 60_000 })).resolves.toBe(2);
    const ttl = await cache.ttl('foo');
    expect(ttl).toBeGreaterThan(3_000);
    expect(ttl).toBeLessThanOrEqual(5_000);
  });

  test('过期后再加一带 durationOnCreate 会重新写入 TTL', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '9', 200);
    await sleep(400);
    await expect(cache.increment('foo', { durationOnCreate: 5_000 })).resolves.toBe(1);
    await expect(cache.ttl('foo')).resolves.toBeGreaterThan(3_000);
  });

  test('并发首次加一只有一次写成 1，且键带 TTL', async () => {
    const cache = createCache();
    const result = await Promise.all([
      cache.increment('foo', { durationOnCreate: 5_000 }),
      cache.increment('foo', { durationOnCreate: 5_000 }),
      cache.increment('foo', { durationOnCreate: 5_000 }),
    ]);
    expect(result.sort((a, b) => a - b)).toStrictEqual([1, 2, 3]);
    await expect(cache.get('foo')).resolves.toBe(3);
    await expect(cache.ttl('foo')).resolves.toBeGreaterThan(3_000);
  });

  test('非整数值加一带 durationOnCreate 失败且不改原值', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '1.5');
    await expect(
      cache.increment('foo', { durationOnCreate: 5_000 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(cache.adapter.getValue('foo')).resolves.toBe('1.5');
    await expect(cache.ttl('foo')).resolves.toBe(-1);
  });

  test('durationOnCreate 小数毫秒失败且不加一', async () => {
    const cache = createCache();
    await expect(
      cache.increment('foo', { durationOnCreate: 1.5 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(cache.get('foo')).resolves.toBeNull();
  });

  test('已有键上 durationOnCreate 小数毫秒失败且不加一', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '3');
    await expect(
      cache.increment('foo', { durationOnCreate: 1.5 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(cache.adapter.getValue('foo')).resolves.toBe('3');
    await expect(cache.ttl('foo')).resolves.toBe(-1);
  });

  test('可读时长字符串会写成对应 TTL', async () => {
    const cache = createCache();
    await expect(cache.increment('foo', { durationOnCreate: '5 seconds' })).resolves.toBe(
      1,
    );
    const ttl = await cache.ttl('foo');
    expect(ttl).toBeGreaterThan(3_000);
    expect(ttl).toBeLessThanOrEqual(5_000);
  });

  test('带小数的小时字符串会解析成整数毫秒', async () => {
    const cache = createCache();
    await expect(cache.increment('foo', { durationOnCreate: '1.5 hours' })).resolves.toBe(
      1,
    );
    const ttl = await cache.ttl('foo');
    expect(ttl).toBeGreaterThan(5_000_000);
    expect(ttl).toBeLessThanOrEqual(5_400_000);
  });

  test('小数毫秒字符串失败且不加一', async () => {
    const cache = createCache();
    await expect(
      cache.increment('foo', { durationOnCreate: '1.5 ms' }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(cache.get('foo')).resolves.toBeNull();
  });

  test('durationOnCreate 为 0 时新建键会立刻过期', async () => {
    const cache = createCache();
    await expect(cache.increment('foo', { durationOnCreate: 0 })).resolves.toBe(1);
    await sleep(5);
    await expect(cache.get('foo')).resolves.toBeNull();
    await expect(cache.ttl('foo')).resolves.toBe(-2);
  });

  test('已有键加一到非 1 时 durationOnCreate 为 0 不改 TTL', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '5');
    await expect(cache.increment('foo', { durationOnCreate: 0 })).resolves.toBe(6);
    await expect(cache.get('foo')).resolves.toBe(6);
    await expect(cache.ttl('foo')).resolves.toBe(-1);
  });
});

describe.each(caches)('increment durationOnIncrement (%s)', (_name, createCache) => {
  test('每次加一都重设 TTL', async () => {
    const cache = createCache();
    await expect(cache.increment('foo', { durationOnIncrement: 5_000 })).resolves.toBe(1);
    const firstTtl = await cache.ttl('foo');
    expect(firstTtl).toBeGreaterThan(3_000);
    expect(firstTtl).toBeLessThanOrEqual(5_000);

    await sleep(50);
    await expect(cache.increment('foo', { durationOnIncrement: 60_000 })).resolves.toBe(
      2,
    );
    const secondTtl = await cache.ttl('foo');
    expect(secondTtl).toBeGreaterThan(50_000);
    expect(secondTtl).toBeLessThanOrEqual(60_000);
    await expect(cache.get('foo')).resolves.toBe(2);
  });

  test('已有无 TTL 的键加一后会写上过期', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '5');
    await expect(cache.ttl('foo')).resolves.toBe(-1);
    await expect(cache.increment('foo', { durationOnIncrement: 5_000 })).resolves.toBe(6);
    await expect(cache.ttl('foo')).resolves.toBeGreaterThan(3_000);
  });

  test('已有较短 TTL 的键加一后改成新时长', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '1', 5_000);
    await expect(cache.increment('foo', { durationOnIncrement: 60_000 })).resolves.toBe(
      2,
    );
    const ttl = await cache.ttl('foo');
    expect(ttl).toBeGreaterThan(50_000);
    expect(ttl).toBeLessThanOrEqual(60_000);
  });

  test('过期后再加一会重新写入 TTL', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '9', 200);
    await sleep(400);
    await expect(cache.increment('foo', { durationOnIncrement: 5_000 })).resolves.toBe(1);
    await expect(cache.ttl('foo')).resolves.toBeGreaterThan(3_000);
  });

  test('并发加一后计数正确且键带 TTL', async () => {
    const cache = createCache();
    const result = await Promise.all([
      cache.increment('foo', { durationOnIncrement: 5_000 }),
      cache.increment('foo', { durationOnIncrement: 5_000 }),
      cache.increment('foo', { durationOnIncrement: 5_000 }),
    ]);
    expect(result.sort((a, b) => a - b)).toStrictEqual([1, 2, 3]);
    await expect(cache.get('foo')).resolves.toBe(3);
    await expect(cache.ttl('foo')).resolves.toBeGreaterThan(3_000);
  });

  test('非整数值加一失败且不改原值', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '1.5');
    await expect(
      cache.increment('foo', { durationOnIncrement: 5_000 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(cache.adapter.getValue('foo')).resolves.toBe('1.5');
    await expect(cache.ttl('foo')).resolves.toBe(-1);
  });

  test('durationOnIncrement 小数毫秒失败且不加一', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '3');
    await expect(
      cache.increment('foo', { durationOnIncrement: 1.5 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(cache.adapter.getValue('foo')).resolves.toBe('3');
    await expect(cache.ttl('foo')).resolves.toBe(-1);
  });

  test('可读时长字符串会写成对应 TTL', async () => {
    const cache = createCache();
    await expect(
      cache.increment('foo', { durationOnIncrement: '5 seconds' }),
    ).resolves.toBe(1);
    const ttl = await cache.ttl('foo');
    expect(ttl).toBeGreaterThan(3_000);
    expect(ttl).toBeLessThanOrEqual(5_000);
  });

  test('带小数的小时字符串会解析成整数毫秒', async () => {
    const cache = createCache();
    await expect(
      cache.increment('foo', { durationOnIncrement: '1.5 hours' }),
    ).resolves.toBe(1);
    const ttl = await cache.ttl('foo');
    expect(ttl).toBeGreaterThan(5_000_000);
    expect(ttl).toBeLessThanOrEqual(5_400_000);
  });

  test('小数毫秒字符串失败且不加一', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '3');
    await expect(
      cache.increment('foo', { durationOnIncrement: '1.5 ms' }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(cache.adapter.getValue('foo')).resolves.toBe('3');
  });

  test('durationOnIncrement 为 0 时键会立刻过期', async () => {
    const cache = createCache();
    await cache.adapter.setValue('foo', '3');
    await expect(cache.increment('foo', { durationOnIncrement: 0 })).resolves.toBe(4);
    await sleep(5);
    await expect(cache.get('foo')).resolves.toBeNull();
    await expect(cache.ttl('foo')).resolves.toBe(-2);
  });
});
