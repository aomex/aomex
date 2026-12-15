import { expectType } from 'ts-expect';
import type { SocketMiddleware } from '@aomex/websocket';
import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { websocketRateLimit, type WebsocketRateLimitOptions } from '../src/websocket';

const store = new Caching(new CacheMemoryAdapter());

expectType<SocketMiddleware>(websocketRateLimit({ store }));

const options = {
  store,
  limit: 30,
  window: '10s',
  errorMessage: '稍后再试',
  id: (ctx) => {
    expectType<string>(ctx.client.id);
    expectType<string>(ctx.event);
    expectType<string>(ctx.client.request.ip);
    return ctx.client.request.ip || false;
  },
  allowList: async (ctx) => ctx.event === 'ping',
  denyList: (ctx) => ctx.client.id === 'ops',
} satisfies WebsocketRateLimitOptions;
void websocketRateLimit(options);

websocketRateLimit({
  store,
  // @ts-expect-error 身份只能是 string 或 false
  id: () => 1,
});

websocketRateLimit({ store, window: '1 hour' });
websocketRateLimit({ store, window: 10_000 });

websocketRateLimit({
  store,
  // @ts-expect-error 无单位的数字字符串不是 DurationInput
  window: '1',
});

websocketRateLimit({
  store,
  // @ts-expect-error limit 须为 number
  limit: '1',
});

websocketRateLimit({
  // @ts-expect-error store 必须是 Caching
  store: {},
});

// @ts-expect-error store 必填
websocketRateLimit({});

// @ts-expect-error store 必填
websocketRateLimit();
