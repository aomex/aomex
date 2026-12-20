import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { internalDestroyServices } from '@aomex/common';
import { afterEach, expect, test } from 'vitest';
import { createTestConsoleLogger } from '../../../console/src/testing';
import { Cron } from '../../src/lib/cron';
import { Task } from '../../src/lib/task';
import type { CronOptions, CronsOptions } from '../../src/lib/type';
import { releaseSlotFlow, renewSlotFlow } from '../../src/scripts/slot-flows';

afterEach(async () => {
  await internalDestroyServices();
});

function createCron(
  options: CronOptions &
    Omit<CronsOptions, 'port' | 'commanders'> & {
      command: string;
      commanders?: CronsOptions['commanders'];
      port?: number;
    },
) {
  const { commanders = '', port = 0, ...rest } = options;
  return new Cron({ ...rest, commanders, port, crontab: [] }, createTestConsoleLogger());
}

function expectWon(result: Awaited<ReturnType<Task['win']>>) {
  expect(result).not.toBe('lose');
  return result as { slot: string; token: string };
}

test('releaseSlot：槽已被别人抢走时不得删掉新 token', async () => {
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 1,
  });
  const started = Date.now();
  const holder = new Task(cron, started, started + 60_000);
  const won = expectWon(await holder.win());

  await cron.cache.set(won.slot, 'stolen-token', 900_000);
  await holder['releaseSlot'](won.slot, won.token);

  expect(await cron.cache.get(won.slot)).toBe('stolen-token');
});

test('renewSlot：槽已被抢走时续期失败且不改写新 token', async () => {
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 1,
  });
  const started = Date.now();
  const holder = new Task(cron, started, started + 60_000);
  const won = expectWon(await holder.win());
  await cron.cache.set(won.slot, 'stolen-token', 5_000);
  const ttlBefore = await cron.cache.ttl(won.slot);

  const renewed = await cron.cache.atomic(
    renewSlotFlow,
    { slot: won.slot },
    {
      token: cron.cache['encodeValue'](won.token),
      px: 1_200_000,
    },
  );

  expect(renewed).toBe('false');
  expect(await cron.cache.get(won.slot)).toBe('stolen-token');
  const ttlAfter = await cron.cache.ttl(won.slot);
  expect(ttlAfter).toBeLessThanOrEqual(ttlBefore);
  expect(ttlAfter).toBeLessThan(60_000);
});

test('releaseSlotFlow / renewSlotFlow 自己的 token 可删可续', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const token = 'pid:1:abc';
  const encoded = cache['encodeValue'](token);
  await cache.set('slot-a', token, 2_000);

  expect(
    await cache.atomic(renewSlotFlow, { slot: 'slot-a' }, { token: encoded, px: 8_000 }),
  ).toBe('true');
  expect(await cache.ttl('slot-a')).toBeGreaterThan(5_000);
  expect(await cache.get('slot-a')).toBe(token);

  expect(
    await cache.atomic(releaseSlotFlow, { slot: 'slot-a' }, { token: encoded }),
  ).toBe('true');
  expect(await cache.get('slot-a')).toBeNull();
});

test('并发 release：只有持有原 token 的一方能删掉槽', async () => {
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 1,
  });
  const started = Date.now();
  const t1 = new Task(cron, started, started + 60_000);
  const won = expectWon(await t1.win());
  const oldToken = won.token;

  // 模拟租约过期后，下一次触发抢到同一执行槽。同一触发时刻的周期键还在。
  await cron.cache.delete(won.slot);
  await expect(new Task(cron, started, started + 60_000).win()).resolves.toBe('lose');
  const t2 = new Task(cron, started + 60_000, started + 120_000);
  const won2 = expectWon(await t2.win());
  expect(won2.slot).toBe(won.slot);

  await Promise.all([
    t1['releaseSlot'](won.slot, oldToken),
    t2['releaseSlot'](won2.slot, won2.token),
  ]);

  // 旧 token 释放应空操作；新 token 释放后槽应空
  expect(await cron.cache.get(won.slot)).toBeNull();
});
