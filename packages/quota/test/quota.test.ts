import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { setTimeout as delay } from 'node:timers/promises';
import { expect, test } from 'vitest';
import { resolveCalendarBucket } from '../src/calendar';
import { Quota } from '../src';
import type { QuotaOptions } from '../src';
import { consumeAtomicScript } from '../src/scripts/consume-atomic';
import { readHashField, writeHashField } from './hash-access';

function createQuota(overrides?: Partial<QuotaOptions>) {
  const cache = new Caching(new CacheMemoryAdapter());
  const quota = new Quota({
    store: cache,
    limit: 3,
    window: { mode: 'relative', duration: '10m' },
    ...overrides,
  });
  return { cache, quota };
}

test('构造：非法 limit / duration / timeZone 抛错', () => {
  const store = new Caching(new CacheMemoryAdapter());
  for (const limit of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(
      () =>
        new Quota({
          store,
          limit,
          window: { mode: 'relative', duration: '1m' },
        }),
    ).toThrow(/limit/);
  }
  for (const duration of [0, -1, '-1ms'] as const) {
    expect(
      () =>
        new Quota({
          store,
          limit: 3,
          window: { mode: 'relative', duration },
        }),
    ).toThrow(/window|duration|时长/);
  }
  for (const timeZone of ['Not/AZone', '', '   ']) {
    expect(
      () =>
        new Quota({
          store,
          limit: 3,
          window: { mode: 'calendar', unit: 'day', timeZone },
        }),
    ).toThrow(/timeZone/);
  }
});

test('小数毫秒向上取整', () => {
  const store = new Caching(new CacheMemoryAdapter());
  const q = new Quota({
    store,
    limit: 1,
    window: { mode: 'relative', duration: 1.5 },
  });
  expect(q['windowState']).toMatchObject({ kind: 'relative', windowMs: 2 });
  const subMs = new Quota({
    store,
    limit: 1,
    window: { mode: 'relative', duration: 0.1 },
  });
  expect(subMs['windowState']).toMatchObject({ kind: 'relative', windowMs: 1 });
});

test('空或纯空白 key 抛错', async () => {
  const { quota } = createQuota();
  for (const key of ['', '   ', '\t', '\n']) {
    await expect(quota.consume(key)).rejects.toThrow(/key/);
    await expect(quota.usage(key)).rejects.toThrow(/key/);
    await expect(quota.reset(key)).rejects.toThrow(/key/);
  }
});

test('非法 amount 抛错且不写计数', async () => {
  const { cache, quota } = createQuota({ limit: 3 });
  for (const amount of [0, -1, 1.5, 4, Number.NaN, Number.POSITIVE_INFINITY]) {
    await expect(quota.consume('a', amount)).rejects.toThrow(/amount/);
  }
  expect(await cache.get(quota['resolveConsumeTarget']('a').cacheKey)).toBeNull();
});

test('usage：相对窗未开窗为满额，开窗后与 consume 对齐且不扣额', async () => {
  const { cache, quota } = createQuota({ limit: 3 });
  expect(await quota.usage('u')).toEqual({
    count: 0,
    remaining: 3,
    resetAfter: 0,
  });
  expect(await quota.usage('u')).toEqual({
    count: 0,
    remaining: 3,
    resetAfter: 0,
  });
  expect(await cache.get(quota['resolveConsumeTarget']('u').cacheKey)).toBeNull();

  expect(await quota.consume('u')).toMatchObject({
    allowed: true,
    remaining: 2,
    count: 1,
  });
  const mid = await quota.usage('u');
  expect(mid).toMatchObject({ count: 1, remaining: 2 });
  expect(mid.resetAfter).toBeGreaterThan(0);
  expect(mid.resetAfter).toBeLessThanOrEqual(600_000);
  expect(mid).not.toHaveProperty('allowed');

  expect(await quota.consume('u')).toMatchObject({ count: 2, remaining: 1 });
  expect(await quota.usage('u')).toMatchObject({ count: 2, remaining: 1 });

  expect(await quota.consume('u')).toMatchObject({ count: 3, remaining: 0 });
  const full = await quota.usage('u');
  expect(full).toMatchObject({ count: 3, remaining: 0 });
  expect(full.resetAfter).toBeGreaterThan(0);

  await quota.reset('u');
  expect(await quota.usage('u')).toEqual({
    count: 0,
    remaining: 3,
    resetAfter: 0,
  });
});

test('usage：负数存量抬回 0；超限 remaining 钳到 0', async () => {
  const { cache, quota } = createQuota({ limit: 2 });
  const key = quota['resolveConsumeTarget']('clamp').cacheKey;
  await writeHashField(cache, key, 'count', '-9', 60_000);
  expect(await quota.usage('clamp')).toMatchObject({
    count: 0,
    remaining: 2,
  });
  await writeHashField(cache, key, 'count', '9', 60_000);
  expect(await quota.usage('clamp')).toEqual({
    count: 9,
    remaining: 0,
    resetAfter: expect.any(Number),
  });
});

test('usage：日历窗未消耗也给出当前桶 resetAfter；跨桶视为 0', async () => {
  const { cache, quota } = createQuota({
    limit: 2,
    window: { mode: 'calendar', unit: 'hour', timeZone: 'UTC' },
  });
  const empty = await quota.usage('cal');
  expect(empty).toMatchObject({ count: 0, remaining: 2 });
  expect(empty.resetAfter).toBeGreaterThan(0);
  expect(empty.resetAfter).toBeLessThanOrEqual(3_600_000);

  expect(await quota.consume('cal')).toMatchObject({ allowed: true, count: 1 });
  const used = await quota.usage('cal');
  expect(used).toMatchObject({ count: 1, remaining: 1 });
  expect(used.resetAfter).toBeGreaterThan(0);

  const target = quota['resolveConsumeTarget']('cal');
  await writeHashField(cache, target.cacheKey, 'count', '2');
  await writeHashField(
    cache,
    target.cacheKey,
    'bucket',
    String(target.bucketStart - 3_600_000),
  );
  expect(await quota.usage('cal')).toMatchObject({
    count: 0,
    remaining: 2,
  });
});

test('consume 累加 remaining / count，满后拒绝', async () => {
  const { quota } = createQuota({ limit: 3 });
  expect(await quota.consume('u')).toMatchObject({
    allowed: true,
    remaining: 2,
    count: 1,
  });
  expect(await quota.consume('u')).toMatchObject({
    allowed: true,
    remaining: 1,
    count: 2,
  });
  expect(await quota.consume('u')).toMatchObject({
    allowed: true,
    remaining: 0,
    count: 3,
  });
  const denied = await quota.consume('u');
  expect(denied).toEqual({
    allowed: false,
    retryAfter: expect.any(Number),
  });
  expect(denied).not.toHaveProperty('count');
  expect(denied).not.toHaveProperty('remaining');
  if (denied.allowed) return;
  expect(denied.retryAfter).toBeGreaterThan(0);
});

test('amount 等于 limit 一次扣满，再次拒绝且计数不变', async () => {
  const { cache, quota } = createQuota({ limit: 3 });
  expect(await quota.consume('edge', 3)).toMatchObject({
    allowed: true,
    remaining: 0,
    count: 3,
  });
  const key = quota['resolveConsumeTarget']('edge').cacheKey;
  const frozen = await readHashField(cache, key, 'count');
  expect(await quota.consume('edge')).toMatchObject({ allowed: false });
  expect(await readHashField(cache, key, 'count')).toBe(frozen);
});

test('consume(key, n) 全成或全不扣', async () => {
  const { cache, quota } = createQuota({ limit: 5 });
  expect(await quota.consume('batch', 3)).toMatchObject({
    allowed: true,
    remaining: 2,
    count: 3,
  });
  expect(await quota.consume('batch', 3)).toEqual({
    allowed: false,
    retryAfter: expect.any(Number),
  });
  expect(
    await readHashField(cache, quota['resolveConsumeTarget']('batch').cacheKey, 'count'),
  ).toBe(3);
  expect(await quota.consume('batch', 2)).toMatchObject({
    allowed: true,
    remaining: 0,
    count: 5,
  });
});

test('reset 清零后可再消耗', async () => {
  const { quota } = createQuota({ limit: 1 });
  expect(await quota.consume('r')).toMatchObject({ allowed: true, remaining: 0 });
  expect(await quota.consume('r')).toMatchObject({ allowed: false });
  await quota.reset('r');
  expect(await quota.consume('r')).toMatchObject({
    allowed: true,
    remaining: 0,
    count: 1,
  });
});

test('relative：窗口内不续期；到期后计数清零', async () => {
  const { cache, quota } = createQuota({
    limit: 5,
    window: { mode: 'relative', duration: 80 },
  });
  await quota.consume('relative-user');
  const key = quota['resolveConsumeTarget']('relative-user').cacheKey;
  const ttl1 = await cache.ttl(key);
  await delay(30);
  await quota.consume('relative-user');
  const ttl2 = await cache.ttl(key);
  expect(ttl2).toBeLessThanOrEqual(ttl1);
  expect(await readHashField(cache, key, 'count')).toBe(2);
  await delay(70);
  expect(await cache.get(key)).toBeNull();
  expect(await quota.consume('relative-user')).toMatchObject({
    allowed: true,
    remaining: 4,
    count: 1,
  });
});

test('不同 key 与 keyPrefix 彼此隔离', async () => {
  const cache = new Caching(new CacheMemoryAdapter());
  const a = new Quota({
    store: cache,
    limit: 1,
    window: { mode: 'relative', duration: '1m' },
    keyPrefix: 'qa',
  });
  const b = new Quota({
    store: cache,
    limit: 1,
    window: { mode: 'relative', duration: '1m' },
    keyPrefix: 'qb',
  });
  expect(await a.consume('same')).toMatchObject({ allowed: true });
  expect(await b.consume('same')).toMatchObject({ allowed: true });
  expect(await a.consume('same')).toMatchObject({ allowed: false });
  expect(await b.consume('same')).toMatchObject({ allowed: false });
});

test('calendar day：稳定键 + bucket 字段，TTL 指向下一 0:00', async () => {
  const { cache, quota } = createQuota({
    limit: 2,
    window: { mode: 'calendar', unit: 'day', timeZone: 'Asia/Shanghai' },
  });
  const before = Temporal.Now.instant();
  const target = quota['resolveConsumeTarget']('cal-day');
  expect(await quota.consume('cal-day')).toMatchObject({
    allowed: true,
    remaining: 1,
    count: 1,
  });
  expect(String(target.cacheKey)).toMatch(/^quota:[a-f0-9]{64}:day:Asia\/Shanghai$/);
  expect(await readHashField(cache, target.cacheKey, 'bucket')).toBe(target.bucketStart);
  const ttl = await cache.ttl(target.cacheKey);
  expect(ttl).toBeGreaterThan(0);
  expect(ttl).toBeLessThanOrEqual(target.windowMs);
  const zoned = before.toZonedDateTimeISO('Asia/Shanghai');
  const next = zoned.startOfDay().add({ days: 1 });
  const expectMs = Number(next.epochMilliseconds - before.epochMilliseconds);
  expect(target.windowMs).toBeGreaterThan(expectMs - 5_000);
  expect(target.windowMs).toBeLessThanOrEqual(expectMs + 5_000);
  expect(await quota.consume('cal-day')).toMatchObject({ allowed: true, remaining: 0 });
  expect(await quota.consume('cal-day')).toMatchObject({ allowed: false });
});

test('calendar hour：稳定键 + bucket 字段', async () => {
  const { cache, quota } = createQuota({
    limit: 1,
    window: { mode: 'calendar', unit: 'hour', timeZone: 'UTC' },
  });
  expect(await quota.consume('cal-hour')).toMatchObject({ allowed: true });
  const { cacheKey, bucketStart } = quota['resolveConsumeTarget']('cal-hour');
  expect(String(cacheKey)).toMatch(/^quota:[a-f0-9]{64}:hour:UTC$/);
  expect(await readHashField(cache, cacheKey, 'count')).toBe(1);
  expect(await readHashField(cache, cacheKey, 'bucket')).toBe(bucketStart);
  expect(await quota.consume('cal-hour')).toMatchObject({ allowed: false });
});

test('calendar 省略 timeZone 时固定环境时区', () => {
  const store = new Caching(new CacheMemoryAdapter());
  const q = new Quota({
    store,
    limit: 1,
    window: { mode: 'calendar', unit: 'day' },
  });
  expect(q['windowState']).toMatchObject({
    kind: 'calendar',
    timeZone: Temporal.Now.timeZoneId(),
  });
});

test('calendar reset 只清当前桶', async () => {
  const { cache, quota } = createQuota({
    limit: 1,
    window: { mode: 'calendar', unit: 'hour', timeZone: 'UTC' },
  });
  await quota.consume('bucket');
  const key = quota['resolveConsumeTarget']('bucket').cacheKey;
  expect(await readHashField(cache, key, 'count')).toBe(1);
  await quota.reset('bucket');
  expect(await cache.get(key)).toBeNull();
  expect(await quota.consume('bucket')).toMatchObject({ allowed: true });
});

test('并发消耗不会超过 limit', async () => {
  const { quota } = createQuota({ limit: 5 });
  const results = await Promise.all(
    Array.from({ length: 20 }, () => quota.consume('race')),
  );
  const allowed = results.filter((r) => r.allowed);
  const denied = results.filter((r) => !r.allowed);
  expect(allowed).toHaveLength(5);
  expect(denied).toHaveLength(15);
});

test('parseUsagePayload：合法与非法载荷', () => {
  const { quota } = createQuota();
  expect(
    quota['parseUsagePayload']('{"count":1,"remaining":2,"resetAfter":100}'),
  ).toEqual({
    count: 1,
    remaining: 2,
    resetAfter: 100,
  });
  expect(quota['parseUsagePayload']('{"count":0,"remaining":3,"resetAfter":0}')).toEqual({
    count: 0,
    remaining: 3,
    resetAfter: 0,
  });
  for (const raw of [
    'not-json',
    'null',
    '{}',
    '{"count":1,"remaining":2}',
    '{"count":-1,"remaining":2,"resetAfter":1}',
    '{"count":1,"remaining":-1,"resetAfter":1}',
    '{"count":1,"remaining":2,"resetAfter":-1}',
    '{"count":"1","remaining":2,"resetAfter":1}',
    '{"count":1,"remaining":2,"resetAfter":1e309}',
  ]) {
    expect(() => quota['parseUsagePayload'](raw)).toThrow(/原子|unparseable|quota/i);
  }
});

test('usage：相对窗有计数但无 TTL 时 resetAfter 回退为 windowMs', async () => {
  const { cache, quota } = createQuota({
    limit: 5,
    window: { mode: 'relative', duration: '1m' },
  });
  const key = quota['resolveConsumeTarget']('nottl').cacheKey;
  await writeHashField(cache, key, 'count', '2');
  expect(await cache.ttl(key)).toBeLessThan(0);
  expect(await quota.usage('nottl')).toEqual({
    count: 2,
    remaining: 3,
    resetAfter: 60_000,
  });
});

test('parseConsumePayload：非法载荷抛错', () => {
  const { quota } = createQuota();
  expect(() => quota['parseConsumePayload']('not-json')).toThrow(
    /原子|unparseable|quota/i,
  );
  expect(() => quota['parseConsumePayload']('null')).toThrow(/原子|unparseable|quota/i);
  expect(() => quota['parseConsumePayload']('{"allowed":true}')).toThrow(
    /原子|unparseable|quota/i,
  );
  expect(() =>
    quota['parseConsumePayload']('{"allowed":false,"retryAfter":"x"}'),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() => quota['parseConsumePayload']('{"allowed":"maybe"}')).toThrow(
    /原子|unparseable|quota/i,
  );
  expect(() => quota['parseConsumePayload']('{"allowed":false,"retryAfter":0}')).toThrow(
    /原子|unparseable|quota/i,
  );
  expect(() => quota['parseConsumePayload']('{"allowed":false,"retryAfter":-1}')).toThrow(
    /原子|unparseable|quota/i,
  );
  expect(() =>
    quota['parseConsumePayload']('{"allowed":false,"retryAfter":1e309}'),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() =>
    quota['parseConsumePayload']('{"allowed":true,"remaining":0,"count":1,"epoch":""}'),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() =>
    quota['parseConsumePayload']('{"allowed":true,"remaining":-1,"count":4}'),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() =>
    quota['parseConsumePayload']('{"allowed":true,"remaining":-1,"count":1}'),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() =>
    quota['parseConsumePayload']('{"allowed":true,"remaining":1,"count":2}'),
  ).toThrow(/原子|unparseable|quota/i);
  const epoch = `w${'a'.repeat(32)}`;
  expect(() =>
    quota['parseConsumePayload'](
      `{"allowed":true,"remaining":1,"count":2,"epoch":"${epoch}"}`,
    ),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() =>
    quota['parseConsumePayload'](
      `{"allowed":true,"remaining":1,"count":2,"epoch":"${epoch}","receipt":0}`,
    ),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() =>
    quota['parseConsumePayload'](
      `{"allowed":true,"remaining":1,"count":2,"epoch":"${epoch}","receipt":1}`,
    ),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() =>
    quota['parseConsumePayload'](
      `{"allowed":true,"remaining":1,"count":2,"epoch":"${epoch}","receipt":""}`,
    ),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() =>
    quota['parseConsumePayload'](
      `{"allowed":true,"remaining":1,"count":2,"epoch":"${epoch}","receipt":"count"}`,
    ),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() =>
    quota['parseConsumePayload'](
      `{"allowed":true,"remaining":1,"count":2,"epoch":"${epoch}","receipt":"r${'a'.repeat(31)}"}`,
    ),
  ).toThrow(/原子|unparseable|quota/i);
  expect(() =>
    quota['parseConsumePayload'](
      `{"allowed":true,"remaining":1,"count":2,"epoch":"${epoch}","receipt":"r${'A'.repeat(32)}"}`,
    ),
  ).toThrow(/原子|unparseable|quota/i);
  const receipt = `r${'ab'.repeat(16)}`;
  expect(
    quota['parseConsumePayload'](
      `{"allowed":true,"remaining":1,"count":2,"epoch":"${epoch}","receipt":"${receipt}"}`,
    ),
  ).toEqual({ allowed: true, remaining: 1, count: 2, epoch, receipt });
});

test('relative 无 TTL 的存量键会补窗', async () => {
  const { cache, quota } = createQuota({
    limit: 5,
    window: { mode: 'relative', duration: '1m' },
  });
  const key = quota['resolveConsumeTarget']('stale').cacheKey;
  await writeHashField(cache, key, 'count', '1');
  expect(await cache.ttl(key)).toBeLessThan(0);
  expect(await quota.consume('stale')).toMatchObject({
    allowed: true,
    remaining: 3,
    count: 2,
  });
  expect(await cache.ttl(key)).toBeGreaterThan(0);
});

test('refund 退回这一笔，再调一次不变', async () => {
  const { cache, quota } = createQuota({ limit: 5 });
  const receipts: string[] = [];
  const createReceipt = quota['createReceipt'].bind(quota);
  quota['createReceipt'] = () => {
    const receipt = createReceipt();
    receipts.push(receipt);
    return receipt;
  };
  const first = await quota.consume('back');
  const second = await quota.consume('back', 2);
  if (!first.allowed || !second.allowed) throw new Error('expected allowed');
  const key = quota['resolveConsumeTarget']('back').cacheKey;
  const [firstReceipt, secondReceipt] = receipts;
  expect(firstReceipt).toMatch(/^r[0-9a-f]{32}$/);
  expect(secondReceipt).toMatch(/^r[0-9a-f]{32}$/);
  expect(firstReceipt).not.toBe(secondReceipt);
  expect(await readHashField(cache, key, 'count')).toBe(3);
  expect(await readHashField(cache, key, 'seq')).toBeNull();
  expect(await readHashField(cache, key, firstReceipt!)).toBe(1);
  expect(await readHashField(cache, key, secondReceipt!)).toBe(2);
  await second.refund();
  expect(await readHashField(cache, key, 'count')).toBe(1);
  expect(await readHashField(cache, key, secondReceipt!)).toBeNull();
  expect(await readHashField(cache, key, firstReceipt!)).toBe(1);
  expect(await readHashField(cache, key, 'seq')).toBeNull();
  await second.refund();
  expect(await readHashField(cache, key, 'count')).toBe(1);
  await first.refund();
  expect(await readHashField(cache, key, 'count')).toBe(0);
  expect(await readHashField(cache, key, firstReceipt!)).toBeNull();
  expect(await cache.ttl(key)).toBeGreaterThan(0);
});

test('relative：refund 到 0 不重新开窗', async () => {
  const { cache, quota } = createQuota({
    limit: 3,
    window: { mode: 'relative', duration: 400 },
  });
  const gate = await quota.consume('hold');
  if (!gate.allowed) throw new Error('expected allowed');
  const key = quota['resolveConsumeTarget']('hold').cacheKey;
  await delay(80);
  const before = await cache.ttl(key);
  await gate.refund();
  const after = await cache.ttl(key);
  expect(after).toBeGreaterThan(0);
  expect(after).toBeLessThanOrEqual(before);
  const again = await quota.consume('hold');
  expect(again).toMatchObject({ allowed: true, count: 1 });
  expect(await cache.ttl(key)).toBeLessThanOrEqual(after);
});

test('窗口换掉之后旧 refund 不作用到新计数', async () => {
  const { cache, quota } = createQuota({ limit: 3 });
  const gate = await quota.consume('old', 2);
  if (!gate.allowed) throw new Error('expected allowed');
  await quota.reset('old');
  await gate.refund();
  const key = quota['resolveConsumeTarget']('old').cacheKey;
  expect(await cache.get(key)).toBeNull();
  expect(await quota.consume('old')).toMatchObject({ allowed: true, count: 1 });
});

test('reset 后旧 refund 不删新窗口的凭证', async () => {
  const { cache, quota } = createQuota({ limit: 3 });
  const receipts: string[] = [];
  const createReceipt = quota['createReceipt'].bind(quota);
  quota['createReceipt'] = () => {
    const receipt = createReceipt();
    receipts.push(receipt);
    return receipt;
  };
  const gate = await quota.consume('gen', 2);
  if (!gate.allowed) throw new Error('expected allowed');
  await quota.reset('gen');
  expect(await quota.consume('gen')).toMatchObject({ allowed: true, count: 1 });
  const key = quota['resolveConsumeTarget']('gen').cacheKey;
  const fresh = receipts[1];
  expect(fresh).toMatch(/^r[0-9a-f]{32}$/);
  expect(await readHashField(cache, key, fresh!)).toBe(1);
  await gate.refund();
  expect(await readHashField(cache, key, 'count')).toBe(1);
  expect(await readHashField(cache, key, fresh!)).toBe(1);
});

test('存量计数正好等于 limit 时拒绝且不改写', async () => {
  const { cache, quota } = createQuota({ limit: 2 });
  const key = quota['resolveConsumeTarget']('eq').cacheKey;
  await writeHashField(cache, key, 'count', '2', 600_000);
  expect(await quota.consume('eq')).toMatchObject({ allowed: false });
  expect(await readHashField(cache, key, 'count')).toBe(2);
});

test('已有计数为 0 时 relative 不重新开窗', async () => {
  const { cache, quota } = createQuota({
    limit: 3,
    window: { mode: 'relative', duration: 300 },
  });
  const key = quota['resolveConsumeTarget']('zero').cacheKey;
  await writeHashField(cache, key, 'count', '0', 300);
  await delay(80);
  const before = await cache.ttl(key);
  expect(await quota.consume('zero')).toMatchObject({
    allowed: true,
    remaining: 2,
    count: 1,
  });
  expect(await cache.ttl(key)).toBeLessThanOrEqual(before);
});

test('小数存量跨过 limit 时拒绝且不改写', async () => {
  const { cache, quota } = createQuota({ limit: 1 });
  const key = quota['resolveConsumeTarget']('frac').cacheKey;
  await writeHashField(cache, key, 'count', '0.5', 600_000);
  expect(await quota.consume('frac')).toMatchObject({ allowed: false });
  expect(await readHashField(cache, key, 'count')).toBe(0.5);
});

test('refund 超过当前计数时停在 0', async () => {
  const { cache, quota } = createQuota({ limit: 5 });
  const gate = await quota.consume('floor', 3);
  if (!gate.allowed) throw new Error('expected allowed');
  const key = quota['resolveConsumeTarget']('floor').cacheKey;
  await writeHashField(cache, key, 'count', '1', 600_000);
  await gate.refund();
  expect(await readHashField(cache, key, 'count')).toBe(0);
  expect(await cache.ttl(key)).toBeGreaterThan(0);
});

test('没有正剩余时间时不删凭证也不减计数', async () => {
  const { cache, quota } = createQuota({ limit: 5 });
  const key = quota['resolveConsumeTarget']('sticky').cacheKey;
  const epoch = `w${'ab'.repeat(16)}`;
  const receipt = `r${'cd'.repeat(16)}`;
  await writeHashField(cache, key, 'count', '3');
  await writeHashField(cache, key, 'epoch', epoch);
  await writeHashField(cache, key, receipt, '2');
  expect(await cache.ttl(key)).toBe(-1);
  await quota['refundOnce']({ cacheKey: key, epoch, receipt });
  expect(await readHashField(cache, key, 'count')).toBe(3);
  expect(await readHashField(cache, key, receipt)).toBe(2);
  expect(await cache.ttl(key)).toBe(-1);
});

test('窗口过期后 refund 不重建计数', async () => {
  const { cache, quota } = createQuota({
    limit: 3,
    window: { mode: 'relative', duration: 40 },
  });
  const gate = await quota.consume('gone');
  if (!gate.allowed) throw new Error('expected allowed');
  const key = quota['resolveConsumeTarget']('gone').cacheKey;
  await delay(60);
  expect(await cache.get(key)).toBeNull();
  await gate.refund();
  expect(await cache.get(key)).toBeNull();
  expect(await quota.consume('gone')).toMatchObject({
    allowed: true,
    remaining: 2,
    count: 1,
  });
});

test('calendar refund 只减当前桶', async () => {
  const { cache, quota } = createQuota({
    limit: 3,
    window: { mode: 'calendar', unit: 'hour', timeZone: 'UTC' },
  });
  const gate = await quota.consume('cal', 2);
  if (!gate.allowed) throw new Error('expected allowed');
  const key = quota['resolveConsumeTarget']('cal').cacheKey;
  const before = await cache.ttl(key);
  await gate.refund();
  expect(await readHashField(cache, key, 'count')).toBe(0);
  expect(await cache.ttl(key)).toBeGreaterThan(0);
  expect(await cache.ttl(key)).toBeLessThanOrEqual(before);
  expect(String(key)).toMatch(/:hour:UTC$/);
});

test('calendar：午夜、整点与夏令时边界', () => {
  const beforeMidnight = Temporal.Instant.from('2026-01-01T15:59:59.500Z');
  const dayBefore = resolveCalendarBucket('day', 'Asia/Shanghai', beforeMidnight);
  expect(dayBefore).toEqual({
    startMs: Temporal.ZonedDateTime.from('2026-01-01T00:00:00+08:00[Asia/Shanghai]')
      .epochMilliseconds,
    ttlMs: 500,
  });
  const midnight = Temporal.Instant.from('2026-01-01T16:00:00Z');
  expect(resolveCalendarBucket('day', 'Asia/Shanghai', midnight).startMs).toBe(
    Temporal.ZonedDateTime.from('2026-01-02T00:00:00+08:00[Asia/Shanghai]')
      .epochMilliseconds,
  );

  const exactHour = Temporal.Instant.from('2026-06-01T07:00:00Z');
  expect(resolveCalendarBucket('hour', 'Asia/Shanghai', exactHour)).toEqual({
    startMs: Temporal.ZonedDateTime.from('2026-06-01T15:00:00+08:00[Asia/Shanghai]')
      .epochMilliseconds,
    ttlMs: 3_600_000,
  });
  const beforeHour = Temporal.Instant.from('2026-06-01T07:59:59.200Z');
  expect(resolveCalendarBucket('hour', 'Asia/Shanghai', beforeHour)).toEqual({
    startMs: Temporal.ZonedDateTime.from('2026-06-01T15:00:00+08:00[Asia/Shanghai]')
      .epochMilliseconds,
    ttlMs: 800,
  });

  const spring = Temporal.Instant.from('2026-03-08T06:30:00Z');
  expect(resolveCalendarBucket('hour', 'America/New_York', spring)).toEqual({
    startMs: Temporal.ZonedDateTime.from('2026-03-08T01:00:00-05:00[America/New_York]')
      .epochMilliseconds,
    ttlMs: 1_800_000,
  });

  // 秋拨：同一墙钟 1:00 出现两次，桶起点瞬间必须不同
  const fallFirst = Temporal.Instant.from('2026-11-01T05:30:00Z');
  const fallSecond = Temporal.Instant.from('2026-11-01T06:30:00Z');
  const fallA = resolveCalendarBucket('hour', 'America/New_York', fallFirst);
  const fallB = resolveCalendarBucket('hour', 'America/New_York', fallSecond);
  expect(fallA.startMs).toBe(
    Temporal.ZonedDateTime.from('2026-11-01T01:00:00-04:00[America/New_York]')
      .epochMilliseconds,
  );
  expect(fallB.startMs).toBe(
    Temporal.ZonedDateTime.from('2026-11-01T01:00:00-05:00[America/New_York]')
      .epochMilliseconds,
  );
  expect(fallA.startMs).not.toBe(fallB.startMs);
});

test('calendar：更大 bucketStart 推进并清零，陈旧请求不回滚', async () => {
  const { cache, quota } = createQuota({
    limit: 1,
    window: { mode: 'calendar', unit: 'hour', timeZone: 'UTC' },
  });
  expect(await quota.consume('advance')).toMatchObject({ allowed: true, count: 1 });
  expect(await quota.consume('advance')).toMatchObject({ allowed: false });
  const key = quota['resolveConsumeTarget']('advance').cacheKey;
  const current = Number(await readHashField(cache, key, 'bucket'));
  const nextStart = current + 3_600_000;

  // 模拟跨入下一桶：更大的起点胜出，计数清零后可再扣
  const advanced = await cache.atomic(
    consumeAtomicScript,
    { slot: key },
    {
      limit: 1,
      windowMs: 3_600_000,
      renew: 1,
      amount: 1,
      epochSeed: `w${'11'.repeat(16)}`,
      receipt: `r${'22'.repeat(16)}`,
      bucketStart: nextStart,
    },
  );
  expect(JSON.parse(advanced)).toMatchObject({ allowed: true, count: 1, remaining: 0 });
  expect(await readHashField(cache, key, 'bucket')).toBe(nextStart);
  expect(await readHashField(cache, key, 'count')).toBe(1);

  // 陈旧起点不能把桶打回去；满额应拒绝且 bucket 不变
  const stale = await cache.atomic(
    consumeAtomicScript,
    { slot: key },
    {
      limit: 1,
      windowMs: 1,
      renew: 1,
      amount: 1,
      epochSeed: `w${'33'.repeat(16)}`,
      receipt: `r${'44'.repeat(16)}`,
      bucketStart: current,
    },
  );
  expect(JSON.parse(stale)).toMatchObject({ allowed: false });
  expect(await readHashField(cache, key, 'bucket')).toBe(nextStart);
  expect(await readHashField(cache, key, 'count')).toBe(1);
});

test('拒绝结果没有 refund', async () => {
  const { quota } = createQuota({ limit: 1 });
  expect(await quota.consume('full')).toMatchObject({ allowed: true });
  const denied = await quota.consume('full');
  expect(denied).toEqual({ allowed: false, retryAfter: expect.any(Number) });
  expect(denied).not.toHaveProperty('refund');
});
