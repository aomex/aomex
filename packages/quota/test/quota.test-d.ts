import { expectType } from 'ts-expect';
import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { Quota } from '../src';
import type {
  QuotaOptions,
  QuotaResult,
  QuotaUsage,
  QuotaWindow,
  QuotaCalendarUnit,
} from '../src';

const cache = new Caching(new CacheMemoryAdapter());

new Quota({
  store: cache,
  limit: 5,
  window: { mode: 'relative', duration: '15m' },
});

new Quota({
  store: cache,
  limit: 5,
  window: { mode: 'relative', duration: 60_000 },
  keyPrefix: 'sms',
});

new Quota({
  store: cache,
  limit: 10,
  window: { mode: 'calendar', unit: 'day' },
});

new Quota({
  store: cache,
  limit: 10,
  window: { mode: 'calendar', unit: 'hour', timeZone: 'Asia/Shanghai' },
});

new Quota({
  // @ts-expect-error store 必须是 Caching
  store: {},
  limit: 1,
  window: { mode: 'relative', duration: '1m' },
});

// @ts-expect-error limit 必填
new Quota({
  store: cache,
  window: { mode: 'relative', duration: '1m' },
});

// @ts-expect-error window 必填
new Quota({
  store: cache,
  limit: 1,
});

new Quota({
  store: cache,
  limit: 1,
  window: {
    mode: 'calendar',
    unit: 'day',
    // @ts-expect-error calendar 不能带 duration
    duration: '1d',
  },
});

new Quota({
  store: cache,
  limit: 1,
  // @ts-expect-error relative 必须带 duration
  window: { mode: 'relative' },
});

new Quota({
  store: cache,
  limit: 1,
  window: {
    // @ts-expect-error 已无 sliding
    mode: 'sliding',
    duration: '1m',
  },
});

new Quota({
  store: cache,
  limit: 1,
  window: {
    // @ts-expect-error 已无 fixed
    mode: 'fixed',
    duration: '1m',
  },
});

new Quota({
  store: cache,
  limit: 1,
  window: {
    mode: 'calendar',
    // @ts-expect-error 非法 unit
    unit: 'week',
  },
});

new Quota({
  store: cache,
  limit: 1,
  window: { mode: 'relative', duration: '1m' },
  // @ts-expect-error 无 peek 配置
  peek: true,
});

const options: QuotaOptions = {
  store: cache,
  limit: 3,
  window: { mode: 'relative', duration: '10m' },
};

const quota = new Quota(options);

async function apiTyping() {
  const gate = await quota.consume('k');
  expectType<QuotaResult>(gate);
  if (gate.allowed) {
    expectType<number>(gate.remaining);
    expectType<number>(gate.count);
    expectType<() => Promise<void>>(gate.refund);
    await gate.refund();
  } else {
    expectType<number>(gate.retryAfter);
    // @ts-expect-error 拒绝结果没有 refund
    await gate.refund();
  }

  const many = await quota.consume('k', 2);
  expectType<QuotaResult>(many);

  const usage = await quota.usage('k');
  expectType<QuotaUsage>(usage);
  expectType<number>(usage.count);
  expectType<number>(usage.remaining);
  expectType<number>(usage.resetAfter);
  // @ts-expect-error usage 无 allowed，不能当闸门
  usage.allowed;

  await quota.reset('k');

  // @ts-expect-error key 须为 string
  await quota.consume(1);
  // @ts-expect-error key 须为 string
  await quota.usage(1);
  // @ts-expect-error 无 peek
  await quota.peek('k');
}

void apiTyping;

expectType<QuotaCalendarUnit>('hour');
expectType<QuotaCalendarUnit>('day');
expectType<QuotaWindow>({ mode: 'relative', duration: '1h' });
expectType<QuotaWindow>({ mode: 'calendar', unit: 'day' });
