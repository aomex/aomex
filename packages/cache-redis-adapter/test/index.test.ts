import RedisMemoryServer from 'redis-memory-server';
import { afterAll, afterEach, beforeAll, describe, expect, test, vitest } from 'vitest';
import { getRedisBinary } from './helper/get-redis-binary';
import { CacheRedisAdapter, type RedisOptions } from '../src';
import sleep from 'sleep-promise';

let redisServer: RedisMemoryServer;
let opts: RedisOptions;
let store: CacheRedisAdapter;

beforeAll(async () => {
  redisServer = await RedisMemoryServer.create({
    binary: getRedisBinary(),
  });
  await redisServer.ensureInstance();
  opts = {
    host: await redisServer.getHost(),
    port: await redisServer.getPort(),
  };
  store = new CacheRedisAdapter({ ...opts });
}, 60_000 /* start redis */);

afterEach(async () => {
  await store.redis.flushall();
});

afterAll(async () => {
  await store.redis.quit();
  await redisServer.stop();
});

test('设置/获取', async () => {
  const result = await store.setValue('foo', 'bar');
  expect(result).toBeTruthy();
  await expect(store.getValue('foo')).resolves.toBe('bar');
});

test('携带过期时间', async () => {
  await store.setValue('foo', 'bar', 1000);
  await sleep(2000);
  await expect(store.getValue('foo')).resolves.toBeNull();
});

test('不存在才设置', async () => {
  await expect(store.setNotExistValue('foo', 'bar')).resolves.toBeTruthy();
  await expect(store.setNotExistValue('foo', 'bar')).resolves.toBeFalsy();
  await expect(store.setNotExistValue('foo-1', 'bar', 1000)).resolves.toBeTruthy();
  await expect(store.setNotExistValue('foo-1', 'bar')).resolves.toBeFalsy();
  await sleep(2000);
  await expect(store.setNotExistValue('foo', 'bar')).resolves.toBeFalsy();
  await expect(store.setNotExistValue('foo-1', 'bar')).resolves.toBeTruthy();
});

test('存在才设置', async () => {
  await expect(store.setExistValue('foo', 'bar')).resolves.toBeFalsy();
  await expect(store.getValue('foo')).resolves.toBeNull();

  await store.setValue('foo', 'old');
  await expect(store.setExistValue('foo', 'bar')).resolves.toBeTruthy();
  await expect(store.getValue('foo')).resolves.toBe('bar');

  await expect(store.setExistValue('foo-1', 'bar', 1000)).resolves.toBeFalsy();
  await store.setValue('foo-1', 'old', 1000);
  await expect(store.setExistValue('foo-1', 'bar', 1000)).resolves.toBeTruthy();
  await expect(store.getValue('foo-1')).resolves.toBe('bar');

  await sleep(2000);
  await expect(store.setExistValue('foo-1', 'again')).resolves.toBeFalsy();
  await expect(store.getValue('foo-1')).resolves.toBeNull();
});

test('判断存在', async () => {
  await expect(store.existsKey('foo')).resolves.toBeFalsy();
  await store.setValue('foo', 'bar', 1000);
  await expect(store.existsKey('foo')).resolves.toBeTruthy();
  await sleep(2000);
  await expect(store.existsKey('foo')).resolves.toBeFalsy();
});

describe('自增', async () => {
  test('默认设置0', async () => {
    await expect(store.increaseValue('foo')).resolves.toBe(1);
    await expect(store.increaseValue('foo')).resolves.toBe(2);
  });

  test('设置初始值', async () => {
    await store.setValue('foo', '30');
    await expect(store.increaseValue('foo')).resolves.toBe(31);
  });

  test('并发', async () => {
    const result = await Promise.all([
      store.increaseValue('foo'),
      store.increaseValue('foo'),
      store.increaseValue('foo'),
      store.increaseValue('foo'),
      store.increaseValue('foo'),
      store.increaseValue('foo'),
      store.increaseValue('foo'),
    ]);
    expect(result.sort()).toStrictEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  test('字符串无法自增', async () => {
    await store.setValue('foo', '"30"');
    await expect(() => store.increaseValue('foo')).rejects.toThrow();
  });
});

describe('自减', async () => {
  test('默认设置0', async () => {
    await expect(store.decreaseValue('foo')).resolves.toBe(-1);
    await expect(store.decreaseValue('foo')).resolves.toBe(-2);
  });

  test('设置初始值', async () => {
    await store.setValue('foo', '30');
    await expect(store.decreaseValue('foo')).resolves.toBe(29);
  });
  test('并发', async () => {
    const result = await Promise.all([
      store.decreaseValue('foo'),
      store.decreaseValue('foo'),
      store.decreaseValue('foo'),
      store.decreaseValue('foo'),
      store.decreaseValue('foo'),
      store.decreaseValue('foo'),
      store.decreaseValue('foo'),
    ]);
    expect(result.sort()).toStrictEqual([-1, -2, -3, -4, -5, -6, -7]);
  });

  test('字符串无法自增', async () => {
    await store.setValue('foo', '"30"');
    await expect(() => store.decreaseValue('foo')).rejects.toThrow();
  });
});

describe('过期时间', async () => {
  test('当缓存存在，未设置过期时间，设置成功', async () => {
    await store.setValue('foo', 'bar');
    await expect(store.expireKey('foo', 1000)).resolves.toBeTruthy();
    await expect(store.getValue('foo')).resolves.toBe('bar');
    await sleep(2000);
    await expect(store.getValue('foo')).resolves.toBeNull();
  });

  test('当缓存存在，已设置过期时间，设置成功', async () => {
    await store.setValue('foo', 'bar', 5000);
    await expect(store.expireKey('foo', 1000)).resolves.toBeTruthy();
    await expect(store.getValue('foo')).resolves.toBe('bar');
    await sleep(2000);
    await expect(store.getValue('foo')).resolves.toBeNull();
  });

  test('当缓存不存在，设置失败', async () => {
    await expect(store.expireKey('foo', 200)).resolves.toBeFalsy();
  });
});

describe('查看剩余时间', () => {
  test('不存在的缓存', async () => {
    await expect(store.ttlKey('foo')).resolves.toBe(-2);
  });

  test('过期的缓存', async () => {
    store.setValue('foo', 'bar', 500);
    await sleep(1000);
    await expect(store.ttlKey('foo')).resolves.toBe(-2);
  });

  test('未设置时间', async () => {
    store.setValue('foo', 'bar');
    await expect(store.ttlKey('foo')).resolves.toBe(-1);
  });

  test('已设置时间', async () => {
    store.setValue('foo', 'bar', 5000);
    await expect(store.ttlKey('foo')).resolves.toBeGreaterThan(4500);
  });
});

describe('数组操作', () => {
  test('左边推入，右边取出', async () => {
    await store.leftPushValue('foo', 'bar', 'baz', 'test');
    await expect(store.rightPopValue('foo')).resolves.toBe('test');
    await expect(store.rightPopValue('foo')).resolves.toBe('baz');
    await expect(store.rightPopValue('foo')).resolves.toBe('bar');
    await expect(store.rightPopValue('foo')).resolves.toBe(null);
  });

  test('不能用get获取', async () => {
    await store.leftPushValue('foo', 'bar');
    await expect(store.getValue('foo')).rejects.toThrowErrorMatchingInlineSnapshot(
      `[ReplyError: WRONGTYPE Operation against a key holding the wrong kind of value]`,
    );
  });

  test('可以使用exists判断', async () => {
    await store.leftPushValue('foo', 'bar');
    await expect(store.existsKey('foo')).resolves.toBeTruthy();
  });

  test('不能自增', async () => {
    await store.leftPushValue('foo', 'bar');
    await expect(store.increaseValue('foo')).rejects.toThrowErrorMatchingInlineSnapshot(
      `[ReplyError: WRONGTYPE Operation against a key holding the wrong kind of value]`,
    );
  });

  test('数组清空后可以自增', async () => {
    await store.leftPushValue('foo', 'bar');
    await store.rightPopValue('foo');
    await expect(store.increaseValue('foo')).resolves.toBe(1);
  });
});

test('原子获取并删除', async () => {
  await store.setValue('foo', 'bar');
  await expect(store.getAndDeleteValue('foo')).resolves.toBe('bar');
  await expect(store.getAndDeleteValue('foo')).resolves.toBeNull();
  await expect(store.existsKey('foo')).resolves.toBeFalsy();
  await expect(store.getAndDeleteValue('missing')).resolves.toBeNull();
});

test('原子获取并删除：并发仅一方拿到值', async () => {
  await store.setValue('once', 'payload');
  const results = await Promise.all(
    Array.from({ length: 20 }, () => store.getAndDeleteValue('once')),
  );
  expect(results.filter((v) => v === 'payload')).toHaveLength(1);
  expect(results.filter((v) => v === null)).toHaveLength(19);
});

test('删除缓存', async () => {
  await store.setValue('foo', '1');
  await store.setValue('bar', '2');
  await expect(store.deleteValue('foo')).resolves.toBeTruthy();

  await expect(store.getValue('foo')).resolves.toBeNull();
  await expect(store.getValue('bar')).resolves.toBe('2');
});

test('删除全部缓存', async () => {
  await store.setValue('foo', '1');
  await store.setValue('bar', '2');
  await expect(store.deleteAllValues()).resolves.toBeTruthy();

  await expect(store.getValue('foo')).resolves.toBeNull();
  await expect(store.getValue('bar')).resolves.toBeNull();
});

test('删除全部指定前缀缓存', async () => {
  const cache1 = new CacheRedisAdapter({ ...opts, keyPrefix: 'aaaa:', db: 0 });
  const cache2 = new CacheRedisAdapter({ ...opts, keyPrefix: 'bbbb:', db: 0 });

  await cache1.setValue('foo', '1');
  await cache1.setValue('bar', '1');
  await cache2.setValue('foo', '2');
  await cache2.setValue('bar', '2');
  let keys = await cache2.redis.keys('*');
  expect(keys.sort()).toStrictEqual(['aaaa:bar', 'aaaa:foo', 'bbbb:bar', 'bbbb:foo']);

  await cache1.deleteAllValues();
  keys = await cache2.redis.keys('*');
  expect(keys.sort()).toStrictEqual(['bbbb:bar', 'bbbb:foo']);

  cache1.redis.disconnect();
  cache2.redis.disconnect();
});

test('disconnect 关闭连接且可重复调用', async () => {
  const adapter = new CacheRedisAdapter({ ...opts, db: 1 });
  await adapter.connect();
  const spy = vitest.spyOn(adapter.redis, 'disconnect');
  await adapter.disconnect();
  expect(spy).toHaveBeenCalledOnce();
  expect(['end', 'close']).toContain(adapter.redis.status);
  await expect(adapter.disconnect()).resolves.toBeUndefined();
  // 已关闭后不再重复 disconnect
  expect(spy).toHaveBeenCalledOnce();
  spy.mockRestore();
});
