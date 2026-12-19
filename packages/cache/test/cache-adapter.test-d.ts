import { expectType, type TypeEqual } from 'ts-expect';
import { CacheAdapter } from '../src';
import { CacheMemoryAdapter } from '../src/adapters/cache-memory-adapter';

const adapter = new CacheMemoryAdapter();

{
  const plain = await adapter.increaseValue('foo');
  expectType<TypeEqual<number, typeof plain>>(true);

  const created = await adapter.increaseValue('foo', { durationOnCreateMS: 20 });
  expectType<TypeEqual<number, typeof created>>(true);

  const refreshed = await adapter.increaseValue('foo', { durationOnIncrementMS: 20 });
  expectType<TypeEqual<number, typeof refreshed>>(true);

  const createOptions: CacheAdapter.IncreaseOptions = { durationOnCreateMS: 20 };
  await adapter.increaseValue('foo', createOptions);
  const incrementOptions: CacheAdapter.IncreaseOptions = { durationOnIncrementMS: 20 };
  await adapter.increaseValue('foo', incrementOptions);

  // @ts-expect-error 必须提供其中一个时长选项
  await adapter.increaseValue('foo', {});
  const bothDurations = { durationOnCreateMS: 20, durationOnIncrementMS: 20 };
  // @ts-expect-error 两个时长选项互斥
  await adapter.increaseValue('foo', bothDurations);
  // @ts-expect-error 多余字段
  await adapter.increaseValue('foo', { durationOnCreateMS: 20, duration: 20 });
  // @ts-expect-error durationOnCreateMS 必须是 number
  await adapter.increaseValue('foo', { durationOnCreateMS: '20' });
  // @ts-expect-error durationOnIncrementMS 必须是 number
  await adapter.increaseValue('foo', { durationOnIncrementMS: '20' });
  // @ts-expect-error 不能把时长作为第二个位置参数
  await adapter.increaseValue('foo', 20);
}
