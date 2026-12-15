import { expectType } from 'ts-expect';
import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { AttemptLimit } from '../src';
import type { AttemptLimitOptions, AttemptLimitResult, AttemptWindowMode } from '../src';

const cache = new Caching(new CacheMemoryAdapter());

new AttemptLimit({
  store: cache,
  limit: 5,
  window: { mode: 'fixed', duration: '15m' },
  lockout: '30m',
});

new AttemptLimit({
  store: cache,
  limit: 5,
  window: { mode: 'sliding', duration: 60_000 },
  lockout: 120_000,
  keyPrefix: 'login',
  onLock: async (key, detail) => {
    expectType<string>(key);
    expectType<number>(detail.count);
    expectType<number>(detail.lockoutMs);
  },
});

new AttemptLimit({
  store: cache,
  limit: 1,
  window: { mode: 'fixed', duration: '1m' },
  lockout: '1m',
  // @ts-expect-error 已无 onUnlock：自然过期无法回调，只覆盖 clear 没有意义
  onUnlock: () => undefined,
});

new AttemptLimit({
  store: cache,
  limit: 1,
  window: { mode: 'fixed', duration: '1m' },
  lockout: '1m',
  // @ts-expect-error 已无 clearOnSuccess
  clearOnSuccess: false,
});

new AttemptLimit({
  // @ts-expect-error store 必须是 Caching
  store: {},
  limit: 1,
  window: { mode: 'fixed', duration: '1m' },
  lockout: '1m',
});

// @ts-expect-error limit 必填
new AttemptLimit({
  store: cache,
  window: { mode: 'fixed', duration: '1m' },
  lockout: '1m',
});

// @ts-expect-error window 必填
new AttemptLimit({
  store: cache,
  limit: 1,
  lockout: '1m',
});

// @ts-expect-error lockout 必填
new AttemptLimit({
  store: cache,
  limit: 1,
  window: { mode: 'fixed', duration: '1m' },
});

new AttemptLimit({
  store: cache,
  limit: 1,
  window: {
    // @ts-expect-error mode 非法
    mode: 'round',
    duration: '1m',
  },
  lockout: '1m',
});

const options: AttemptLimitOptions = {
  store: cache,
  limit: 3,
  window: { mode: 'fixed' as AttemptWindowMode, duration: '10m' },
  lockout: '1h',
};

const attempts = new AttemptLimit(options);

async function apiTyping() {
  const checked = await attempts.check('k');
  expectType<AttemptLimitResult>(checked);
  if (checked.allowed) {
    expectType<number>(checked.remaining);
    expectType<number>(checked.count);
  } else {
    expectType<number>(checked.retryAfter);
  }

  const gate = await attempts.consume('k');
  expectType<AttemptLimitResult>(gate);
  if (gate.allowed) {
    expectType<number>(gate.remaining);
    expectType<number>(gate.count);
  } else {
    expectType<number>(gate.retryAfter);
  }

  await attempts.clear('k');

  // @ts-expect-error key 须为 string
  await attempts.check(1);
  // @ts-expect-error 已无 hit
  await attempts.hit('k');
}

void apiTyping;
