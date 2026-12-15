import { expectType, type TypeEqual } from 'ts-expect';
import type { Caching } from '@aomex/cache';
import { getAndSet, type RateLimitState } from '../src/scripts/get-and-set';

const state = {
  key: 'k',
  remaining: 1,
  resetAt: 0,
} satisfies RateLimitState;
expectType<TypeEqual<string, typeof state.key>>(true);
expectType<TypeEqual<number, typeof state.remaining>>(true);
expectType<TypeEqual<number, typeof state.resetAt>>(true);

declare const cache: Caching;
const result = getAndSet(cache, { key: 'k', limit: 1, window: 1000 });
expectType<TypeEqual<Promise<RateLimitState>, typeof result>>(true);

getAndSet(cache, {
  key: 'k',
  limit: 1,
  // @ts-expect-error window 须为 number
  window: '1s',
});
