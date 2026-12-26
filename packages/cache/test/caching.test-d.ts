import { type TypeEqual, expectType } from 'ts-expect';
import { CacheKey, Caching, defineAtomicFlow, type AtomicFlow } from '../src';

let cache!: Caching;
const cacheKey = CacheKey.key('foo', 1);

// get
{
  const result1 = await cache.get('');
  expectType<TypeEqual<Caching.Types | null, typeof result1>>(true);

  const result2 = await cache.get('', 1);
  expectType<TypeEqual<number, typeof result2>>(true);

  const result3 = await cache.get<string>('');
  expectType<TypeEqual<string | null, typeof result3>>(true);

  const resultBuf = await cache.get<Buffer>('');
  expectType<TypeEqual<Buffer | null, typeof resultBuf>>(true);

  const resultU8 = await cache.get<Uint8Array>('');
  expectType<TypeEqual<Uint8Array | null, typeof resultU8>>(true);

  const result4 = await cache.get(cacheKey);
  expectType<TypeEqual<Caching.Types | null, typeof result4>>(true);

  const result5 = await cache.get(cacheKey, 1);
  expectType<TypeEqual<number, typeof result5>>(true);
}

// getAndDelete
{
  const result1 = await cache.getAndDelete('');
  expectType<TypeEqual<Caching.Types | null, typeof result1>>(true);

  const result2 = await cache.getAndDelete('', 1);
  expectType<TypeEqual<number, typeof result2>>(true);

  const result3 = await cache.getAndDelete<string>('');
  expectType<TypeEqual<string | null, typeof result3>>(true);

  const result4 = await cache.getAndDelete(cacheKey);
  expectType<TypeEqual<Caching.Types | null, typeof result4>>(true);

  const result5 = await cache.getAndDelete(cacheKey, 1);
  expectType<TypeEqual<number, typeof result5>>(true);

  // @ts-expect-error
  await cache.getAndDelete(1);
}

// set
{
  expectType<boolean>(await cache.set('', ''));
  await cache.set('', 1);
  await cache.set('', {});
  await cache.set('', []);
  await cache.set('', false);
  await cache.set('', Buffer.from('hi'));
  await cache.set('', new Uint8Array([1, 2, 3]));
  await cache.set('', '', 100);
  await cache.set('', '', '1 day');
  await cache.set('', '', '30m');
  await cache.set('', '', '1.5 hours');
  await cache.set('', '', '500ms');
  await cache.set(cacheKey, 'v');
  await cache.set(cacheKey, 'v', 100);
  await cache.set(cacheKey, 'v', '1 week');
  // @ts-expect-error 无单位的数字字符串不是 DurationInput
  await cache.set('', '', '100');
  // @ts-expect-error
  await cache.set('', '', 'abc');
  // @ts-expect-error
  await cache.set('', '', true);
  // @ts-expect-error
  await cache.set(1, '');
}

// setIfNotExists
{
  expectType<boolean>(await cache.setIfNotExists('', ''));
  await cache.setIfNotExists('', 1);
  await cache.setIfNotExists('', {});
  await cache.setIfNotExists('', []);
  await cache.setIfNotExists('', false);
  await cache.setIfNotExists('', '', 100);
  await cache.setIfNotExists('', '', '20 seconds');
  await cache.setIfNotExists(cacheKey, 'v');
  await cache.setIfNotExists(cacheKey, 'v', '1 minute');
  // @ts-expect-error
  await cache.setIfNotExists('', '', '100');
  // @ts-expect-error
  await cache.setIfNotExists('', '', false);
}

// setNX（deprecated 别名，签名与 setIfNotExists 一致）
{
  expectType<boolean>(await cache.setNX('', ''));
  await cache.setNX('', 1);
  await cache.setNX(cacheKey, 'v', '1 minute');
  // @ts-expect-error
  await cache.setNX('', '', '100');
}

// setIfExists
{
  expectType<boolean>(await cache.setIfExists('', ''));
  await cache.setIfExists('', 1);
  await cache.setIfExists('', {});
  await cache.setIfExists('', []);
  await cache.setIfExists('', false);
  await cache.setIfExists('', '', 100);
  await cache.setIfExists('', '', '20 seconds');
  await cache.setIfExists(cacheKey, 'v');
  await cache.setIfExists(cacheKey, 'v', '1 minute');
  // @ts-expect-error
  await cache.setIfExists('', '', '100');
  // @ts-expect-error
  await cache.setIfExists('', '', false);
}

// delete
{
  expectType<boolean>(await cache.delete(''));
  expectType<boolean>(await cache.delete(cacheKey));
  // @ts-expect-error
  await cache.delete('', '');
}

// deleteAll
{
  expectType<boolean>(await cache.deleteAll());
  // @ts-expect-error
  await cache.deleteAll('');
}

// exists
{
  expectType<boolean>(await cache.exists(''));
  expectType<boolean>(await cache.exists(cacheKey));
}

// increase
{
  const result = await cache.increment('a');
  expectType<TypeEqual<number, typeof result>>(true);
  expectType<TypeEqual<number, Awaited<ReturnType<typeof cache.increment>>>>(true);
  await cache.increment(cacheKey);
  const created = await cache.increment('a', { durationOnCreate: 20 });
  expectType<TypeEqual<number, typeof created>>(true);
  await cache.increment(cacheKey, { durationOnCreate: '12min' });
  await cache.increment('a', { durationOnCreate: '1 minute' });
  const options: Caching.IncrementOptions = { durationOnCreate: '12min' };
  await cache.increment('a', options);
  const refreshed = await cache.increment('a', { durationOnIncrement: 20 });
  expectType<TypeEqual<number, typeof refreshed>>(true);
  await cache.increment(cacheKey, { durationOnIncrement: '12min' });
  await cache.increment('a', { durationOnIncrement: '1 minute' });
  const incrementOptions: Caching.IncrementOptions = { durationOnIncrement: '12min' };
  await cache.increment('a', incrementOptions);
  // @ts-expect-error 时长不能作为第二个位置参数
  await cache.increment('a', '12min');
  // @ts-expect-error 必须提供其中一个时长选项
  await cache.increment('a', {});
  // @ts-expect-error durationOnCreate 类型错误
  await cache.increment('a', { durationOnCreate: true });
  // @ts-expect-error durationOnIncrement 类型错误
  await cache.increment('a', { durationOnIncrement: true });
  // @ts-expect-error 多余字段
  await cache.increment('a', { durationOnCreate: 20, duration: 20 });
  // @ts-expect-error 两个时长选项互斥
  await cache.increment('a', { durationOnCreate: 20, durationOnIncrement: 20 });
}

// decrease
{
  const result = await cache.decrement('a');
  expectType<TypeEqual<number, typeof result>>(true);
  await cache.decrement(cacheKey);
}

// expires
{
  const result = await cache.expire('', 20);
  expectType<TypeEqual<boolean, typeof result>>(true);
  await cache.expire(cacheKey, 20);
  await cache.expire('', '1 minute');
  await cache.expire(cacheKey, '2 months');
  // @ts-expect-error
  await cache.expire('', '100');
  // @ts-expect-error
  await cache.expire('', true);
  // @ts-expect-error duration 必填
  await cache.expire('');
}

// ttl / leftPush / rightPop 接受 CacheKey
{
  await cache.ttl(cacheKey);
  await cache.leftPush(cacheKey, 'a');
  await cache.leftPush(cacheKey, Buffer.from('hi'));
  await cache.leftPush(cacheKey, new Uint8Array([1, 2, 3]));
  await cache.rightPop(cacheKey);
  const popped = await cache.rightPop<Buffer>(cacheKey);
  expectType<TypeEqual<Buffer | null, typeof popped>>(true);
  const poppedU8 = await cache.rightPop<Uint8Array>(cacheKey);
  expectType<TypeEqual<Uint8Array | null, typeof poppedU8>>(true);
}

// singleFlight
{
  const r1 = await cache.singleFlight('k', async (): Promise<string> => 'x');
  expectType<TypeEqual<string, typeof r1>>(true);

  const r2 = await cache.singleFlight('k', async () => 1 as const);
  expectType<TypeEqual<1, typeof r2>>(true);

  const r3 = await cache.singleFlight('k', async () => null);
  expectType<TypeEqual<null, typeof r3>>(true);

  const r4 = await cache.singleFlight(cacheKey, async () => ({ a: 1 }));
  expectType<TypeEqual<{ a: number }, typeof r4>>(true);

  const r5 = await cache.singleFlight('k', async (): Promise<string | null> => 'a');
  expectType<TypeEqual<string | null, typeof r5>>(true);

  const r6 = await cache.singleFlight('k', async () => 'literal');
  expectType<TypeEqual<'literal', typeof r6>>(true);

  // @ts-expect-error key 必须是 Caching.Key
  await cache.singleFlight(1, async () => 'x');

  // @ts-expect-error factory 必须返回 Promise
  await cache.singleFlight('k', () => 'x');

  // @ts-expect-error 返回值须为 Caching.Types | null
  await cache.singleFlight('k', async () => undefined);

  // @ts-expect-error 缺少 factory
  await cache.singleFlight('k');
}

// 手动指定类型
{
  await cache.get<object | string>('foo');
  await cache.get<any[] | string>('foo');
  await cache.get<string[] | string>('foo');
  await cache.get<File[] | string>('foo');
  await cache.get<unknown[] | string>('foo');
  await cache.get<object>('foo');
}

// key / keyHash
{
  expectType<TypeEqual<CacheKey, ReturnType<Caching['key']>>>(true);
  expectType<TypeEqual<CacheKey, ReturnType<Caching['keyHash']>>>(true);
  cache.key('a', 1);
  cache.keyHash('a', 1);
  cache.key();
  // @ts-expect-error
  cache.key(true);
  // @ts-expect-error
  cache.keyHash(false);
  // @ts-expect-error ensureReady 为 protected
  cache.ensureReady;
}

// atomic
{
  const flow = defineAtomicFlow({
    keys: ['count', 'lockout'],
    steps: (step) => [
      step.incr('count', 'n'),
      step.del('lockout'),
      step.return({ n: step.ref('n') }),
    ],
  });
  expectType<
    TypeEqual<AtomicFlow<readonly ['count', 'lockout'], readonly []>, typeof flow>
  >(true);
  expectType<string>(await cache.atomic(flow, { count: 'a', lockout: 'b' }));
  const withArgv = defineAtomicFlow({
    keys: ['count', 'lockout'],
    argv: ['limit', 'windowMs'],
    steps: (step) => [
      step.pexpire('count', step.argv('windowMs')),
      // @ts-expect-error 未声明的参数名
      step.pexpire('lockout', step.argv('nope')),
      step.return('1'),
    ],
  });
  expectType<
    TypeEqual<
      AtomicFlow<readonly ['count', 'lockout'], readonly ['limit', 'windowMs']>,
      typeof withArgv
    >
  >(true);
  expectType<string>(
    await cache.atomic(
      withArgv,
      { count: cacheKey, lockout: 'b' },
      { limit: 1, windowMs: 'x' },
    ),
  );
  defineAtomicFlow({
    keys: ['count'],
    steps: (step) => [
      // @ts-expect-error 未声明的键名
      step.del('lockout'),
      step.return('1'),
    ],
  });
  defineAtomicFlow({
    // @ts-expect-error 键名重复
    keys: ['count', 'count'],
    steps: (step) => [step.return('1')],
  });
  defineAtomicFlow({
    // @ts-expect-error 键名不能为空
    keys: [''],
    steps: (step) => [step.return('1')],
  });
  defineAtomicFlow({
    keys: ['count'],
    // @ts-expect-error 参数名重复
    argv: ['limit', 'limit'],
    steps: (step) => [step.return('1')],
  });
  defineAtomicFlow({
    keys: ['count'],
    // @ts-expect-error 参数名不能为空
    argv: [''],
    steps: (step) => [step.return('1')],
  });
  // @ts-expect-error 缺少 lockout
  await cache.atomic(flow, { count: 'a' });
  // @ts-expect-error 多余键名
  await cache.atomic(flow, { count: 'a', lockout: 'b', extra: 'c' });
  // @ts-expect-error 值须为 Caching.Key
  await cache.atomic(flow, { count: true, lockout: 'b' });
  // @ts-expect-error 无参数的流程不能再传 argv
  await cache.atomic(flow, { count: 'a', lockout: 'b' }, { limit: 1 });
  // @ts-expect-error 缺少 windowMs
  await cache.atomic(withArgv, { count: 'a', lockout: 'b' }, { limit: 1 });
  await cache.atomic(
    withArgv,
    { count: 'a', lockout: 'b' },
    // @ts-expect-error 多余参数名
    { limit: 1, windowMs: 2, extra: 3 },
  );
  // @ts-expect-error 参数值仅 string | number
  await cache.atomic(withArgv, { count: 'a', lockout: 'b' }, { limit: {}, windowMs: 2 });
  // @ts-expect-error 缺少 keys
  await cache.atomic(flow);
}

// hash：字段和值接受标量表达式，键名仍只能用声明过的
{
  defineAtomicFlow({
    keys: ['slot'],
    argv: ['field'],
    steps: (step) => [
      step.hSet('slot', step.argv('field'), null),
      step.hSet('slot', true, false),
      step.hSet('slot', 1, ''),
      step.assign('seq', '1'),
      step.hSet('slot', step.ref('seq'), step.ref('seq')),
      step.hGet('slot', step.argv('field'), 'got'),
      step.hGetDel('slot', step.ref('got'), 'gone'),
      step.return(step.ref('gone')),
    ],
  });
  defineAtomicFlow({
    keys: ['slot'],
    steps: (step) => [
      // @ts-expect-error 未声明的键名
      step.hGet('other', 'a', 'v'),
      // @ts-expect-error 未声明的键名
      step.hSet('other', 'a', '1'),
      // @ts-expect-error 未声明的键名
      step.hGetDel('other', 'a', 'v'),
      // @ts-expect-error 字段值不能是普通对象
      step.hSet('slot', 'a', { foo: 1 }),
      // @ts-expect-error 字段值不能是 undefined
      step.hSet('slot', 'a', undefined),
      step.return('1'),
    ],
  });
}
