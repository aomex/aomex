import { expectType } from 'ts-expect';
import type { WebMiddleware } from '@aomex/web';
import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { rateLimit, type RateLimitOptions } from '../src/rate-limit';

const store = new Caching(new CacheMemoryAdapter());

expectType<WebMiddleware>(rateLimit({ store }));

const options = {
  store,
  limit: 30,
  window: '10s',
  errorMessage: '稍后再试',
  headers: false,
} satisfies RateLimitOptions;
void rateLimit(options);

rateLimit({ store, window: '1 hour' });
rateLimit({ store, window: 10_000 });
rateLimit({ store, window: 3600 * 1_000 });

rateLimit({
  store,
  // @ts-expect-error 无单位的数字字符串不是 DurationInput
  window: '1',
});

rateLimit({
  store,
  // @ts-expect-error limit 须为 number
  limit: '1',
});

rateLimit({
  // @ts-expect-error store 必须是 Caching
  store: {},
});

// @ts-expect-error store 必填
rateLimit({});

// @ts-expect-error store 必填
rateLimit();
