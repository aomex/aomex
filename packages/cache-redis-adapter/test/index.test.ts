import { Caching, defineAtomicFlow } from '@aomex/cache';
import RedisMemoryServer from 'redis-memory-server';
import { afterAll, afterEach, beforeAll, describe, expect, test, vitest } from 'vitest';
import { getRedisBinary } from './helper/get-redis-binary';
import { CacheRedisAdapter, type RedisOptions } from '../src';
import { compileFlowLua } from '../src/compile-flow-lua';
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

  test('durationOnCreate 仅在结果为 1 时写入 TTL', async () => {
    await expect(store.increaseValue('foo', { durationOnCreateMS: 5_000 })).resolves.toBe(
      1,
    );
    await expect(store.ttlKey('foo')).resolves.toBeGreaterThan(3_000);
    await expect(
      store.increaseValue('foo', { durationOnCreateMS: 60_000 }),
    ).resolves.toBe(2);
    await expect(store.ttlKey('foo')).resolves.toBeLessThanOrEqual(5_000);
  });

  test('durationOnIncrement 每次加一都重设 TTL', async () => {
    await expect(
      store.increaseValue('foo', { durationOnIncrementMS: 5_000 }),
    ).resolves.toBe(1);
    await expect(store.ttlKey('foo')).resolves.toBeGreaterThan(3_000);
    await expect(
      store.increaseValue('foo', { durationOnIncrementMS: 60_000 }),
    ).resolves.toBe(2);
    await expect(store.ttlKey('foo')).resolves.toBeGreaterThan(50_000);
  });

  test('durationOnCreate 非法时长在加一前失败', async () => {
    await expect(
      store.increaseValue('foo', { durationOnCreateMS: Number.NaN }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBeNull();
    await expect(
      store.increaseValue('foo', { durationOnCreateMS: -1 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBeNull();
    await expect(
      store.increaseValue('foo', { durationOnCreateMS: Number.POSITIVE_INFINITY }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBeNull();
    await expect(
      store.increaseValue('foo', { durationOnCreateMS: 1.5 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBeNull();
  });

  test('durationOnIncrement 非法时长在加一前失败', async () => {
    await expect(
      store.increaseValue('foo', { durationOnIncrementMS: Number.NaN }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBeNull();
    await expect(
      store.increaseValue('foo', { durationOnIncrementMS: -1 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBeNull();
    await expect(
      store.increaseValue('foo', { durationOnIncrementMS: 1.5 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBeNull();
    await expect(
      store.increaseValue('foo', { durationOnIncrementMS: Number.POSITIVE_INFINITY }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBeNull();
  });

  test('durationOnCreate 在错误类型上失败', async () => {
    await store.leftPushValue('foo', 'bar');
    await expect(
      store.increaseValue('foo', { durationOnCreateMS: 5_000 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值的类型不正确]`);
    await expect(store.ttlKey('foo')).resolves.toBe(-1);
  });

  test('durationOnIncrement 在错误类型上失败', async () => {
    await store.leftPushValue('foo', 'bar');
    await expect(
      store.increaseValue('foo', { durationOnIncrementMS: 5_000 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值的类型不正确]`);
    await expect(store.ttlKey('foo')).resolves.toBe(-1);
  });

  test('durationOnCreate 非整数值失败且不改原值', async () => {
    await store.setValue('foo', '1.5');
    await expect(
      store.increaseValue('foo', { durationOnCreateMS: 5_000 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBe('1.5');
    await expect(store.ttlKey('foo')).resolves.toBe(-1);
  });

  test('已有键上 durationOnCreate 小数时长失败且不加一', async () => {
    await store.setValue('foo', '3');
    await expect(
      store.increaseValue('foo', { durationOnCreateMS: 1.5 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBe('3');
    await expect(store.ttlKey('foo')).resolves.toBe(-1);
  });

  test('durationOnCreate 为 0 时新建键立刻删除', async () => {
    await expect(store.increaseValue('foo', { durationOnCreateMS: 0 })).resolves.toBe(1);
    await expect(store.getValue('foo')).resolves.toBeNull();
    await expect(store.ttlKey('foo')).resolves.toBe(-2);
  });

  test('durationOnIncrement 为 0 时键立刻删除', async () => {
    await store.setValue('foo', '3');
    await expect(store.increaseValue('foo', { durationOnIncrementMS: 0 })).resolves.toBe(
      4,
    );
    await expect(store.getValue('foo')).resolves.toBeNull();
    await expect(store.ttlKey('foo')).resolves.toBe(-2);
  });

  test('durationOnIncrement 非整数值失败且不改原值', async () => {
    await store.setValue('foo', '1.5');
    await expect(
      store.increaseValue('foo', { durationOnIncrementMS: 5_000 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
    await expect(store.getValue('foo')).resolves.toBe('1.5');
    await expect(store.ttlKey('foo')).resolves.toBe(-1);
  });

  test('durationOnCreate 的 EVALSHA 缓存与 NOSCRIPT 恢复', async () => {
    await expect(store.increaseValue('foo', { durationOnCreateMS: 5_000 })).resolves.toBe(
      1,
    );
    await store.redis.script('FLUSH');
    await expect(store.increaseValue('bar', { durationOnCreateMS: 5_000 })).resolves.toBe(
      1,
    );
    await expect(store.ttlKey('bar')).resolves.toBeGreaterThan(3_000);
  });

  test('durationOnIncrement 的 EVALSHA 缓存与 NOSCRIPT 恢复', async () => {
    await expect(
      store.increaseValue('foo', { durationOnIncrementMS: 5_000 }),
    ).resolves.toBe(1);
    await store.redis.script('FLUSH');
    await expect(
      store.increaseValue('bar', { durationOnIncrementMS: 5_000 }),
    ).resolves.toBe(1);
    await expect(store.ttlKey('bar')).resolves.toBeGreaterThan(3_000);
  });

  test('NOSCRIPT 恢复后重试仍失败则翻译错误且不再 LOAD', async () => {
    await expect(store.increaseValue('foo', { durationOnCreateMS: 5_000 })).resolves.toBe(
      1,
    );
    await store.redis.script('FLUSH');
    await store.leftPushValue('bar', 'keep');
    const spy = vitest.spyOn(store.redis, 'script');
    try {
      await expect(
        store.increaseValue('bar', { durationOnCreateMS: 5_000 }),
      ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值的类型不正确]`);
      expect(spy.mock.calls.filter((call) => call[0] === 'LOAD')).toHaveLength(1);
    } finally {
      spy.mockRestore();
    }
    await expect(store.ttlKey('bar')).resolves.toBe(-1);
    await expect(store.rightPopValue('bar')).resolves.toBe('keep');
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

describe('runAtomicScript', () => {
  const transferFlow = defineAtomicFlow({
    keys: ['src', 'dst'],
    steps: (step) => [
      step.get('src', 'from'),
      step.when(step.eq(step.ref('from'), null), [
        step.return({ ok: false, reason: 'missing' }),
      ]),
      step.assign('n', step.num(step.ref('from'))),
      step.when(step.lt(step.ref('n'), 1), [step.return({ ok: false, reason: 'empty' })]),
      step.set('src', step.sub(step.ref('n'), 1)),
      step.get('dst', 'toRaw'),
      step.when(
        step.eq(step.ref('toRaw'), null),
        [step.assign('to', 0)],
        [step.assign('to', step.num(step.ref('toRaw')))],
      ),
      step.set('dst', step.add(step.ref('to'), 1)),
      step.return({
        ok: true,
        from: step.sub(step.ref('n'), 1),
        to: step.add(step.ref('to'), 1),
      }),
    ],
  });

  test('流程编译后多键读改写', async () => {
    await store.setValue('a', '5');
    await store.setValue('b', '1');
    const raw = await store.runAtomicScript(transferFlow, ['a', 'b'], []);
    expect(JSON.parse(raw)).toEqual({ ok: true, from: 4, to: 2 });
    await expect(store.getValue('a')).resolves.toBe('4');
    await expect(store.getValue('b')).resolves.toBe('2');
  });

  test('并发不丢不重', async () => {
    await store.setValue('src', '30');
    await store.setValue('dst', '0');
    const results = await Promise.all(
      Array.from({ length: 30 }, () =>
        store.runAtomicScript(transferFlow, ['src', 'dst'], []),
      ),
    );
    expect(
      results.map((item) => JSON.parse(item)).filter((item) => item.ok),
    ).toHaveLength(30);
    await expect(store.getValue('src')).resolves.toBe('0');
    await expect(store.getValue('dst')).resolves.toBe('30');
  });

  test('键数量不匹配', async () => {
    await expect(store.runAtomicScript(transferFlow, ['a'], [])).rejects.toThrow(
      /key count|键数量/i,
    );
  });

  test('EVALSHA 缓存与 NOSCRIPT 恢复', async () => {
    await store.setValue('a', '2');
    await store.setValue('b', '0');
    await store.runAtomicScript(transferFlow, ['a', 'b'], []);
    expect(store['atomicScriptShas'].has(compileFlowLua(transferFlow))).toBe(true);
    await store.redis.script('FLUSH');
    const raw = await store.runAtomicScript(transferFlow, ['a', 'b'], []);
    expect(JSON.parse(raw)).toMatchObject({ ok: true });
  });

  test('Caching.atomic 走 Redis 适配器', async () => {
    const { Caching, defineAtomicFlow } = await import('@aomex/cache');
    const cache = new Caching(store);
    const flow = defineAtomicFlow({
      keys: ['slot'],
      argv: ['payload'],
      steps: (step) => [
        step.set('slot', step.argv('payload')),
        step.return(step.argv('payload')),
      ],
    });
    expect(await cache.atomic(flow, { slot: 'via-caching' }, { payload: 'ok' })).toBe(
      'ok',
    );
    await expect(store.getValue('via-caching')).resolves.toBe('ok');
  });

  test('静态标量返回与内存适配器的 JSON 文本一致', async () => {
    const cache = new Caching(store);
    const zero = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [step.return(0)],
    });
    const nothing = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [step.return(null)],
    });
    const no = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [step.return(false)],
    });
    expect(await cache.atomic(zero, { slot: 's' })).toBe('0');
    expect(await cache.atomic(nothing, { slot: 's' })).toBe('null');
    expect(await cache.atomic(no, { slot: 's' })).toBe('false');
  });

  test('defineAtomicFlow 生成的 Lua 可在 Redis 执行', async () => {
    const { Caching, defineAtomicFlow } = await import('@aomex/cache');
    const cache = new Caching(store);
    const flow = defineAtomicFlow({
      keys: ['count', 'lock'],
      steps: (step) => [
        step.incr('count', 'n'),
        step.setNx('lock', '1', 5_000, 'locked'),
        step.return({ n: step.ref('n'), locked: step.ref('locked') }),
      ],
    });
    expect(
      JSON.parse(await cache.atomic(flow, { count: 'flow-a', lock: 'flow-b' })),
    ).toEqual({
      n: 1,
      locked: true,
    });
    expect(
      JSON.parse(await cache.atomic(flow, { count: 'flow-a', lock: 'flow-b' })),
    ).toEqual({
      n: 2,
      locked: false,
    });
  });

  test('分支内赋值写回外层，且 null 字段保留', async () => {
    const { Caching, defineAtomicFlow } = await import('@aomex/cache');
    const cache = new Caching(store);
    const flow = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.assign('remain', -1),
        step.when(step.lt(step.ref('remain'), 0), [step.assign('remain', 30)]),
        step.get('slot', 'missing'),
        step.return({
          remain: step.ref('remain'),
          missing: step.ref('missing'),
        }),
      ],
    });
    expect(JSON.parse(await cache.atomic(flow, { slot: 'absent' }))).toEqual({
      remain: 30,
      missing: null,
    });
  });

  describe('Lua 运行时边界', () => {
    test.each([
      ['1.5', 1.5],
      ['1e2', 100],
      ['1E+2', 100],
      ['-1.5e-1', -0.15],
      ['-3', -3],
      ['01', 1],
      ['1.0', 1],
      ['2.5e1', 25],
    ] as const)('GET 字符串 %j 按数值识别并与数字相等', async (raw, expected) => {
      await store.setValue('n', raw);
      const flow = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.get('slot', 'cur'),
          step.assign('hit', false),
          step.when(step.eq(step.ref('cur'), expected), [step.assign('hit', true)]),
          step.assign('n', step.num(step.ref('cur'))),
          step.return({ hit: step.ref('hit'), n: step.ref('n') }),
        ],
      });
      const parsed = JSON.parse(await new Caching(store).atomic(flow, { slot: 'n' }));
      expect(parsed.hit).toBe(true);
      expect(parsed.n).toBeCloseTo(expected, 10);
    });

    test('小数与科学计数法参与大小比较', async () => {
      await store.setValue('a', '1.5');
      await store.setValue('b', '1e2');
      await store.setValue('c', '-1.5e-1');
      const flow = defineAtomicFlow({
        keys: ['a', 'b', 'c'],
        steps: (step) => [
          step.get('a', 'a'),
          step.get('b', 'b'),
          step.get('c', 'c'),
          step.assign('gt', false),
          step.when(step.gt(step.ref('a'), 1), [step.assign('gt', true)]),
          step.assign('gtMiss', false),
          step.when(step.gt(step.ref('a'), 2), [step.assign('gtMiss', true)]),
          step.assign('gte', false),
          step.when(step.gte(step.ref('b'), 100), [step.assign('gte', true)]),
          step.assign('lt', false),
          step.when(step.lt(step.ref('c'), 0), [step.assign('lt', true)]),
          step.assign('lte', false),
          step.when(step.lte(step.ref('a'), 1.5), [step.assign('lte', true)]),
          step.assign('ne', false),
          step.when(step.ne(step.ref('a'), 2), [step.assign('ne', true)]),
          step.return({
            gt: step.ref('gt'),
            gtMiss: step.ref('gtMiss'),
            gte: step.ref('gte'),
            lt: step.ref('lt'),
            lte: step.ref('lte'),
            ne: step.ref('ne'),
          }),
        ],
      });
      expect(
        JSON.parse(await new Caching(store).atomic(flow, { a: 'a', b: 'b', c: 'c' })),
      ).toEqual({
        gt: true,
        gtMiss: false,
        gte: true,
        lt: true,
        lte: true,
        ne: true,
      });
    });

    test.each([
      '+1',
      '.5',
      '1.',
      'NaN',
      'Infinity',
      '-Infinity',
      '1abc',
      '',
      ' 1',
      '1 ',
      '0x10',
      'true',
      '1e',
      '1.2.3',
      '--1',
    ])('拒绝数字字符串 %j，依赖它的写入不发生', async (raw) => {
      await store.setValue('marker', 'old');
      await store.setValue('raw', raw);
      const flow = defineAtomicFlow({
        keys: ['marker', 'raw'],
        steps: (step) => [
          step.get('raw', 'cur'),
          step.set('marker', step.num(step.ref('cur'))),
          step.return('ok'),
        ],
      });
      await expect(
        new Caching(store).atomic(flow, { marker: 'marker', raw: 'raw' }),
      ).rejects.toThrow(/数字|number/i);
      await expect(store.getValue('marker')).resolves.toBe('old');
      await expect(store.getValue('raw')).resolves.toBe(raw);
    });

    test('大小比较遇到非数字时不改写', async () => {
      await store.setValue('marker', 'old');
      await store.setValue('raw', '1abc');
      const flow = defineAtomicFlow({
        keys: ['marker', 'raw'],
        steps: (step) => [
          step.get('raw', 'cur'),
          step.when(step.gt(step.ref('cur'), 0), [step.set('marker', 'hacked')]),
          step.return('ok'),
        ],
      });
      await expect(
        new Caching(store).atomic(flow, { marker: 'marker', raw: 'raw' }),
      ).rejects.toThrow(/数字|number/i);
      await expect(store.getValue('marker')).resolves.toBe('old');
    });

    test.each([
      ['1e308', '1e308'],
      ['-1e308', '-1e308'],
    ] as const)('加法溢出 %s + %s 视为非数字，依赖它的写入不发生', async (a, b) => {
      await store.setValue('marker', 'old');
      const flow = defineAtomicFlow({
        keys: ['marker'],
        argv: ['a', 'b'],
        steps: (step) => [
          step.set('marker', step.num(step.add(step.argv('a'), step.argv('b')))),
          step.return('ok'),
        ],
      });
      await expect(
        new Caching(store).atomic(flow, { marker: 'marker' }, { a, b }),
      ).rejects.toThrow(/数字|number/i);
      await expect(store.getValue('marker')).resolves.toBe('old');
    });

    test('无穷相减得到 NaN，依赖它的写入不发生', async () => {
      await store.setValue('marker', 'old');
      const flow = defineAtomicFlow({
        keys: ['marker'],
        argv: ['a', 'b'],
        steps: (step) => [
          step.set(
            'marker',
            step.num(
              step.sub(
                step.add(step.argv('a'), step.argv('b')),
                step.add(step.argv('a'), step.argv('b')),
              ),
            ),
          ),
          step.return('ok'),
        ],
      });
      await expect(
        new Caching(store).atomic(flow, { marker: 'marker' }, { a: '1e308', b: '1e308' }),
      ).rejects.toThrow(/数字|number/i);
      await expect(store.getValue('marker')).resolves.toBe('old');
    });

    test('字符串与数字、空值、布尔按运行时规则比较', async () => {
      await store.setValue('one', '1');
      await store.setValue('oneDot', '1.0');
      await store.setValue('padded', '01');
      await store.setValue('sci', '1e2');
      await store.setValue('empty', '');
      await store.setValue('plus', '+1');
      await store.setValue('wordNil', 'nil');
      await store.setValue('wordTrue', 'true');
      await store.setValue('same', 'abc');
      const flow = defineAtomicFlow({
        keys: [
          'one',
          'oneDot',
          'padded',
          'sci',
          'empty',
          'plus',
          'gone',
          'wordNil',
          'wordTrue',
          'same',
        ],
        steps: (step) => [
          step.get('one', 'oneV'),
          step.get('oneDot', 'dotV'),
          step.get('padded', 'padV'),
          step.get('sci', 'sciV'),
          step.get('empty', 'emptyV'),
          step.get('plus', 'plusV'),
          step.get('gone', 'goneV'),
          step.get('wordNil', 'nilV'),
          step.get('wordTrue', 'trueV'),
          step.get('same', 'sameV'),
          step.assign('eqOne', false),
          step.when(step.eq(step.ref('oneV'), 1), [step.assign('eqOne', true)]),
          step.assign('eqDot', false),
          step.when(step.eq(step.ref('dotV'), 1), [step.assign('eqDot', true)]),
          step.assign('eqPad', false),
          step.when(step.eq(step.ref('padV'), 1), [step.assign('eqPad', true)]),
          step.assign('eqSci', false),
          step.when(step.eq(step.ref('sciV'), 100), [step.assign('eqSci', true)]),
          step.assign('eqEmpty', false),
          step.when(step.eq(step.ref('emptyV'), 0), [step.assign('eqEmpty', true)]),
          step.assign('eqPlus', false),
          step.when(step.eq(step.ref('plusV'), 1), [step.assign('eqPlus', true)]),
          step.assign('eqGone', false),
          step.when(step.eq(step.ref('goneV'), null), [step.assign('eqGone', true)]),
          step.assign('eqNilWord', false),
          step.when(step.eq(step.ref('nilV'), null), [step.assign('eqNilWord', true)]),
          step.assign('eqTrueWord', false),
          step.when(step.eq(step.ref('trueV'), true), [step.assign('eqTrueWord', true)]),
          step.assign('eqSame', false),
          step.when(step.eq(step.ref('sameV'), 'abc'), [step.assign('eqSame', true)]),
          step.assign('localTrue', true),
          step.assign('eqLocalTrue', false),
          step.when(step.eq(step.ref('localTrue'), true), [
            step.assign('eqLocalTrue', true),
          ]),
          step.compareAndSet('one', 1, 'swapped', undefined, 'casOne'),
          step.compareAndSet('oneDot', 1, 'swapped', undefined, 'casDot'),
          step.compareAndSet('padded', 1, 'swapped', undefined, 'casPad'),
          step.compareAndSet('sci', 100, 'swapped', undefined, 'casSci'),
          step.compareAndSet('wordTrue', true, 'swapped', undefined, 'casTrue'),
          step.compareAndDel('oneDot', 1, 'cadDot'),
          step.compareAndSet('gone', null, 'created', undefined, 'casNil'),
          step.return({
            eqOne: step.ref('eqOne'),
            eqDot: step.ref('eqDot'),
            eqPad: step.ref('eqPad'),
            eqSci: step.ref('eqSci'),
            eqEmpty: step.ref('eqEmpty'),
            eqPlus: step.ref('eqPlus'),
            eqGone: step.ref('eqGone'),
            eqNilWord: step.ref('eqNilWord'),
            eqTrueWord: step.ref('eqTrueWord'),
            eqSame: step.ref('eqSame'),
            eqLocalTrue: step.ref('eqLocalTrue'),
            casOne: step.ref('casOne'),
            casDot: step.ref('casDot'),
            casPad: step.ref('casPad'),
            casSci: step.ref('casSci'),
            casTrue: step.ref('casTrue'),
            cadDot: step.ref('cadDot'),
            casNil: step.ref('casNil'),
          }),
        ],
      });
      expect(
        JSON.parse(
          await new Caching(store).atomic(flow, {
            one: 'one',
            oneDot: 'oneDot',
            padded: 'padded',
            sci: 'sci',
            empty: 'empty',
            plus: 'plus',
            gone: 'gone',
            wordNil: 'wordNil',
            wordTrue: 'wordTrue',
            same: 'same',
          }),
        ),
      ).toEqual({
        eqOne: true,
        eqDot: true,
        eqPad: true,
        eqSci: true,
        eqEmpty: false,
        eqPlus: false,
        eqGone: true,
        eqNilWord: false,
        eqTrueWord: false,
        eqSame: true,
        eqLocalTrue: true,
        casOne: true,
        casDot: false,
        casPad: false,
        casSci: false,
        casTrue: true,
        cadDot: false,
        casNil: true,
      });
      await expect(store.getValue('one')).resolves.toBe('swapped');
      await expect(store.getValue('oneDot')).resolves.toBe('1.0');
      await expect(store.getValue('padded')).resolves.toBe('01');
      await expect(store.getValue('sci')).resolves.toBe('1e2');
      await expect(store.getValue('wordTrue')).resolves.toBe('swapped');
      await expect(store.getValue('gone')).resolves.toBe('created');
      await expect(store.getValue('empty')).resolves.toBe('');
      await expect(store.getValue('plus')).resolves.toBe('+1');
    });

    test.each([0, -1, 1.5] as const)('字面量 px %s 失败，本次写入不发生', async (px) => {
      await store.setValue('k', 'old');
      const flow = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.set('slot', 'new', px), step.return('ok')],
      });
      await expect(new Caching(store).atomic(flow, { slot: 'k' })).rejects.toThrow(
        /整数|integer/i,
      );
      await expect(store.getValue('k')).resolves.toBe('old');
    });

    test.each([
      ['0', /整数|integer/i],
      ['-5', /整数|integer/i],
      ['1.5', /整数|integer/i],
      ['1.5e0', /整数|integer/i],
      ['abc', /数字|number/i],
      ['+10', /数字|number/i],
      ['.5', /数字|number/i],
      ['1.', /数字|number/i],
      ['NaN', /数字|number/i],
      ['Infinity', /数字|number/i],
    ] as const)('argv px %j 失败，过期设置不发生', async (px, message) => {
      await store.setValue('k', 'old');
      const flow = defineAtomicFlow({
        keys: ['slot'],
        argv: ['px'],
        steps: (step) => [step.pexpire('slot', step.argv('px')), step.return('ok')],
      });
      await expect(
        new Caching(store).atomic(flow, { slot: 'k' }, { px }),
      ).rejects.toThrow(message);
      await expect(store.getValue('k')).resolves.toBe('old');
      await expect(store.redis.pttl('k')).resolves.toBe(-1);
    });

    test('字面量正整数 px 生效', async () => {
      const flow = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.set('slot', 'kept', 1500),
          step.pttl('slot', 'ttl'),
          step.return({ ttl: step.ref('ttl') }),
        ],
      });
      const parsed = JSON.parse(await new Caching(store).atomic(flow, { slot: 'k' }));
      expect(parsed.ttl).toBeGreaterThan(0);
      expect(parsed.ttl).toBeLessThanOrEqual(1500);
      await expect(store.getValue('k')).resolves.toBe('kept');
    });

    test.each([
      ['1000.0', 1000],
      ['1e3', 1000],
      ['2.5e3', 2500],
      ['1.5e3', 1500],
    ] as const)('整数值 px 字符串 %s 生效', async (raw, pxMs) => {
      const flow = defineAtomicFlow({
        keys: ['slot'],
        argv: ['px'],
        steps: (step) => [
          step.set('slot', 'kept', step.argv('px')),
          step.pttl('slot', 'ttl'),
          step.return({ ttl: step.ref('ttl') }),
        ],
      });
      const parsed = JSON.parse(
        await new Caching(store).atomic(flow, { slot: 'k' }, { px: raw }),
      );
      expect(parsed.ttl).toBeGreaterThan(0);
      expect(parsed.ttl).toBeLessThanOrEqual(pxMs);
      await expect(store.getValue('k')).resolves.toBe('kept');
    });

    test('null 与布尔写入固定字符串，返回值保留 null 和 false', async () => {
      const flow = defineAtomicFlow({
        keys: [
          'nilOut',
          'trueOut',
          'falseOut',
          'numOut',
          'fromMissing',
          'fromRef',
          'absent',
        ],
        steps: (step) => [
          step.set('nilOut', null),
          step.set('trueOut', true),
          step.set('falseOut', false),
          step.set('numOut', 1.5),
          step.get('absent', 'missing'),
          step.set('fromMissing', step.ref('missing')),
          step.assign('flag', false),
          step.set('fromRef', step.ref('flag')),
          step.return({
            n: null,
            t: true,
            f: false,
            missing: step.ref('missing'),
            flag: step.ref('flag'),
          }),
        ],
      });
      expect(
        JSON.parse(
          await new Caching(store).atomic(flow, {
            nilOut: 'nil-out',
            trueOut: 'true-out',
            falseOut: 'false-out',
            numOut: 'num-out',
            fromMissing: 'from-missing',
            fromRef: 'from-ref',
            absent: 'absent',
          }),
        ),
      ).toEqual({
        n: null,
        t: true,
        f: false,
        missing: null,
        flag: false,
      });
      await expect(store.getValue('nil-out')).resolves.toBe('null');
      await expect(store.getValue('true-out')).resolves.toBe('true');
      await expect(store.getValue('false-out')).resolves.toBe('false');
      await expect(store.getValue('num-out')).resolves.toBe('1.5');
      await expect(store.getValue('from-missing')).resolves.toBe('null');
      await expect(store.getValue('from-ref')).resolves.toBe('false');
      await expect(store.getValue('absent')).resolves.toBeNull();
    });

    test('脚本中途失败时恢复写入、删除和 TTL', async () => {
      await store.setValue('keep', 'old', 60_000);
      await store.setValue('plain', 'stay');
      await store.setValue('removed', 'back');
      await store.setValue('bad', 'nope');
      await store.setValue('idle', 'same', 60_000);
      const flow = defineAtomicFlow({
        keys: ['keep', 'plain', 'removed', 'fresh', 'bad', 'idle'],
        steps: (step) => [
          step.set('keep', 'new'),
          step.set('plain', 'changed', 5_000),
          step.del('removed'),
          step.set('fresh', 'temp'),
          step.incr('bad', 'n'),
          step.return('ok'),
        ],
      });
      await expect(
        new Caching(store).atomic(flow, {
          keep: 'keep',
          plain: 'plain',
          removed: 'removed',
          fresh: 'fresh',
          bad: 'bad',
          idle: 'idle',
        }),
      ).rejects.toThrow(/整数|integer/i);
      await expect(store.getValue('keep')).resolves.toBe('old');
      const keepTtl = await store.redis.pttl('keep');
      expect(keepTtl).toBeGreaterThan(30_000);
      expect(keepTtl).toBeLessThanOrEqual(60_000);
      await expect(store.getValue('plain')).resolves.toBe('stay');
      await expect(store.redis.pttl('plain')).resolves.toBe(-1);
      await expect(store.getValue('removed')).resolves.toBe('back');
      await expect(store.redis.pttl('removed')).resolves.toBe(-1);
      await expect(store.getValue('fresh')).resolves.toBeNull();
      await expect(store.getValue('bad')).resolves.toBe('nope');
      await expect(store.getValue('idle')).resolves.toBe('same');
      const idleTtl = await store.redis.pttl('idle');
      expect(idleTtl).toBeGreaterThan(30_000);
      expect(idleTtl).toBeLessThanOrEqual(60_000);
    });

    test.each(['', '1.0', '1e2', '0x10', '+1'] as const)(
      'INCR %j 失败时回滚此前写入',
      async (raw) => {
        await store.setValue('marker', 'old', 60_000);
        await store.setValue('counter', raw);
        const flow = defineAtomicFlow({
          keys: ['marker', 'counter'],
          steps: (step) => [
            step.set('marker', 'new'),
            step.incr('counter', 'n'),
            step.return(step.ref('n')),
          ],
        });
        await expect(
          new Caching(store).atomic(flow, { marker: 'marker', counter: 'counter' }),
        ).rejects.toThrow(/整数|integer/i);
        await expect(store.getValue('marker')).resolves.toBe('old');
        await expect(store.getValue('counter')).resolves.toBe(raw);
        const ttl = await store.redis.pttl('marker');
        expect(ttl).toBeGreaterThan(30_000);
        expect(ttl).toBeLessThanOrEqual(60_000);
      },
    );

    test('数值步骤失败时回滚此前的写入和 TTL', async () => {
      await store.setValue('marker', 'old', 60_000);
      const flow = defineAtomicFlow({
        keys: ['marker'],
        argv: ['raw'],
        steps: (step) => [
          step.set('marker', 'new'),
          step.set('marker', step.num(step.argv('raw'))),
          step.return('ok'),
        ],
      });
      await expect(
        new Caching(store).atomic(flow, { marker: 'marker' }, { raw: 'abc' }),
      ).rejects.toThrow(/数字|number/i);
      await expect(store.getValue('marker')).resolves.toBe('old');
      const ttl = await store.redis.pttl('marker');
      expect(ttl).toBeGreaterThan(30_000);
      expect(ttl).toBeLessThanOrEqual(60_000);
    });

    test('结果名可以使用 _hit、_ok、_v', async () => {
      await store.setValue('slot', 'old');
      const flow = defineAtomicFlow({
        keys: ['slot', 'fresh'],
        steps: (step) => [
          step.setNx('fresh', 'nx', undefined, '_ok'),
          step.compareAndSet('slot', 'old', 'new', undefined, '_hit'),
          step.getDel('slot', '_v'),
          step.return({
            ok: step.ref('_ok'),
            hit: step.ref('_hit'),
            value: step.ref('_v'),
          }),
        ],
      });
      expect(
        JSON.parse(
          await new Caching(store).atomic(flow, { slot: 'slot', fresh: 'fresh' }),
        ),
      ).toEqual({
        ok: true,
        hit: true,
        value: 'new',
      });
      await expect(store.getValue('fresh')).resolves.toBe('nx');
      await expect(store.getValue('slot')).resolves.toBeNull();
    });

    test('string get 遇 list 键抛类型错误并回滚此前写入', async () => {
      await store.leftPushValue('list', 'a');
      await store.setValue('other', 'keep');
      const flow = defineAtomicFlow({
        keys: ['slot', 'other'],
        steps: (step) => [
          step.set('other', 'changed'),
          step.get('slot', 'v'),
          step.return(step.ref('v')),
        ],
      });
      await expect(
        new Caching(store).atomic(flow, { slot: 'list', other: 'other' }),
      ).rejects.toThrow(/类型|type/i);
      await expect(store.getValue('other')).resolves.toBe('keep');
      await expect(store.rightPopValue('list')).resolves.toBe('a');
    });

    test('ZSET 步骤：空集 zRange 为 null、同 member 覆盖、负 rank 裁剪', async () => {
      const flow = defineAtomicFlow({
        keys: ['bucket'],
        argv: ['now', 'startTime', 'limit'],
        steps: (step) => [
          step.zRemRangeByScore('bucket', 0, step.num(step.argv('startTime')), 'trimmed'),
          step.zAdd('bucket', step.num(step.argv('now')), step.argv('now'), 'added'),
          step.zCard('bucket', 'card'),
          step.zRange('bucket', 0, 0, 'oldest'),
          step.zRemRangeByRank(
            'bucket',
            0,
            step.sub(0, step.add(step.num(step.argv('limit')), 1)),
            'rankTrim',
          ),
          step.zCard('bucket', 'after'),
          step.pexpire('bucket', 60_000),
          step.return({
            card: step.ref('card'),
            oldest: step.ref('oldest'),
            after: step.ref('after'),
            rankTrim: step.ref('rankTrim'),
          }),
        ],
      });
      const empty = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zRange('bucket', 0, 0, 'first'),
          step.return({ first: step.ref('first') }),
        ],
      });
      expect(JSON.parse(await new Caching(store).atomic(empty, { bucket: 'z' }))).toEqual(
        { first: null },
      );

      expect(
        JSON.parse(
          await new Caching(store).atomic(
            flow,
            { bucket: 'z' },
            { now: 100, startTime: 50, limit: 2 },
          ),
        ),
      ).toMatchObject({ card: 1, oldest: '100', after: 1 });
      expect(
        JSON.parse(
          await new Caching(store).atomic(
            flow,
            { bucket: 'z' },
            { now: 200, startTime: 50, limit: 2 },
          ),
        ),
      ).toMatchObject({ card: 2, after: 2 });
      expect(
        JSON.parse(
          await new Caching(store).atomic(
            flow,
            { bucket: 'z' },
            { now: 300, startTime: 50, limit: 2 },
          ),
        ),
      ).toMatchObject({ card: 3, rankTrim: 1, after: 2, oldest: '100' });

      const overwrite = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zAdd('bucket', 999, '200', 'added'),
          step.zRange('bucket', 0, 0, 'oldest'),
          step.zRange('bucket', -1, -1, 'newest'),
          step.zCard('bucket', 'card'),
          step.return({
            added: step.ref('added'),
            oldest: step.ref('oldest'),
            newest: step.ref('newest'),
            card: step.ref('card'),
          }),
        ],
      });
      expect(
        JSON.parse(await new Caching(store).atomic(overwrite, { bucket: 'z' })),
      ).toEqual({ added: 0, oldest: '300', newest: '200', card: 2 });
    });

    test('ZSET 边界：缺键 / 闭区间裁分 / 越界 zRange / 类型冲突回滚', async () => {
      const cache = new Caching(store);
      const missing = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zCard('bucket', 'card'),
          step.zRange('bucket', 0, 0, 'first'),
          step.zRemRangeByScore('bucket', 0, 1, 'byScore'),
          step.zRemRangeByRank('bucket', 0, -1, 'byRank'),
          step.return({
            card: step.ref('card'),
            first: step.ref('first'),
            byScore: step.ref('byScore'),
            byRank: step.ref('byRank'),
          }),
        ],
      });
      expect(JSON.parse(await cache.atomic(missing, { bucket: 'absent' }))).toEqual({
        card: 0,
        first: null,
        byScore: 0,
        byRank: 0,
      });

      const seed = defineAtomicFlow({
        keys: ['bucket'],
        argv: ['score', 'member'],
        steps: (step) => [
          step.zAdd('bucket', step.num(step.argv('score')), step.argv('member'), 'a'),
          step.return(step.ref('a')),
        ],
      });
      await cache.atomic(seed, { bucket: 'edge' }, { score: 1, member: 'a' });
      await cache.atomic(seed, { bucket: 'edge' }, { score: 2, member: 'b' });
      await cache.atomic(seed, { bucket: 'edge' }, { score: 3, member: 'c' });

      const trimScore = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zRemRangeByScore('bucket', 2, 2, 'removed'),
          step.zCard('bucket', 'card'),
          step.zRange('bucket', 10, 10, 'oob'),
          step.return({
            removed: step.ref('removed'),
            card: step.ref('card'),
            oob: step.ref('oob'),
          }),
        ],
      });
      expect(JSON.parse(await cache.atomic(trimScore, { bucket: 'edge' }))).toEqual({
        removed: 1,
        card: 2,
        oob: null,
      });

      await store.setValue('plain', 's');
      const zOnString = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zAdd('bucket', 1, 'm', 'added'),
          step.return(step.ref('added')),
        ],
      });
      await expect(cache.atomic(zOnString, { bucket: 'plain' })).rejects.toThrow(
        /类型|type/i,
      );
      await expect(store.getValue('plain')).resolves.toBe('s');

      const boom = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zAdd('bucket', 9, 'x', 'added'),
          step.get('bucket', 'v'),
          step.return(step.ref('v')),
        ],
      });
      await expect(cache.atomic(boom, { bucket: 'edge' })).rejects.toThrow(/类型|type/i);
      const card = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [step.zCard('bucket', 'c'), step.return({ c: step.ref('c') })],
      });
      expect(JSON.parse(await cache.atomic(card, { bucket: 'edge' }))).toEqual({ c: 2 });
    });

    test('非整数 rank 抛下标错误并回滚此前 ZADD', async () => {
      const cache = new Caching(store);
      const seed = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zAdd('bucket', 1.5, 'a', 'added'),
          step.return(step.ref('added')),
        ],
      });
      expect(await cache.atomic(seed, { bucket: 'z' })).toBe('1');

      const byRange = defineAtomicFlow({
        keys: ['bucket'],
        argv: ['rank'],
        steps: (step) => [
          step.zAdd('bucket', 2, 'b', 'added'),
          step.zRange('bucket', step.num(step.argv('rank')), 0, 'hit'),
          step.return(step.ref('hit')),
        ],
      });
      await expect(
        cache.atomic(byRange, { bucket: 'z' }, { rank: '1.5' }),
      ).rejects.toThrow(/整数|integer/i);

      const byRank = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zAdd('bucket', 3, 'c', 'added'),
          step.zRemRangeByRank('bucket', -1.5, -1, 'removed'),
          step.return(step.ref('removed')),
        ],
      });
      await expect(cache.atomic(byRank, { bucket: 'z' })).rejects.toThrow(
        /整数|integer/i,
      );

      const inspect = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zCard('bucket', 'card'),
          step.zRange('bucket', -1, -1, 'newest'),
          step.return({ card: step.ref('card'), newest: step.ref('newest') }),
        ],
      });
      expect(JSON.parse(await cache.atomic(inspect, { bucket: 'z' }))).toEqual({
        card: 1,
        newest: 'a',
      });
    });

    test('setNx 遇到 list / zset 返回 false 且不覆盖', async () => {
      const cache = new Caching(store);
      await store.leftPushValue('list', 'a');
      const seed = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zAdd('bucket', 1, 'a', 'added'),
          step.return(step.ref('added')),
        ],
      });
      await cache.atomic(seed, { bucket: 'z' });
      const nx = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.setNx('bucket', 'nope', undefined, 'ok'),
          step.return(step.ref('ok')),
        ],
      });
      expect(await cache.atomic(nx, { bucket: 'list' })).toBe('false');
      expect(await cache.atomic(nx, { bucket: 'z' })).toBe('false');
      await expect(store.rightPopValue('list')).resolves.toBe('a');
      const inspect = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zCard('bucket', 'card'),
          step.zRange('bucket', 0, 0, 'oldest'),
          step.return({ card: step.ref('card'), oldest: step.ref('oldest') }),
        ],
      });
      expect(JSON.parse(await cache.atomic(inspect, { bucket: 'z' }))).toEqual({
        card: 1,
        oldest: 'a',
      });
    });

    test('同分成员按 UTF-8 字节序', async () => {
      const cache = new Caching(store);
      const bmp = '\uFFFF';
      const supplementary = '\u{10000}';
      const add = defineAtomicFlow({
        keys: ['bucket'],
        argv: ['member'],
        steps: (step) => [
          step.zAdd('bucket', 1, step.argv('member'), 'added'),
          step.return(step.ref('added')),
        ],
      });
      await cache.atomic(add, { bucket: 'z' }, { member: supplementary });
      await cache.atomic(add, { bucket: 'z' }, { member: bmp });
      const inspect = defineAtomicFlow({
        keys: ['bucket'],
        steps: (step) => [
          step.zRange('bucket', 0, 0, 'oldest'),
          step.zRange('bucket', -1, -1, 'newest'),
          step.return({
            oldest: step.ref('oldest'),
            newest: step.ref('newest'),
          }),
        ],
      });
      expect(JSON.parse(await cache.atomic(inspect, { bucket: 'z' }))).toEqual({
        oldest: bmp,
        newest: supplementary,
      });
    });

    test('HASH：字段读写、取走一次、错误类型回滚', async () => {
      const cache = new Caching(store);
      const flow = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.hSet('slot', 'count', '1'),
          step.hSet('slot', 'receipt', '2'),
          step.hGet('slot', 'receipt', 'amount'),
          step.hGetDel('slot', 'receipt', 'gone'),
          step.hGetDel('slot', 'receipt', 'again'),
          step.pexpire('slot', 60_000),
          step.return({
            amount: step.ref('amount'),
            gone: step.ref('gone'),
            again: step.ref('again'),
          }),
        ],
      });
      expect(JSON.parse(await cache.atomic(flow, { slot: 'h' }))).toEqual({
        amount: '2',
        gone: '2',
        again: null,
      });
      const ttl = await store.redis.pttl('h');
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(60_000);

      await store.setValue('plain', 'keep');
      const wrong = defineAtomicFlow({
        keys: ['slot', 'other'],
        steps: (step) => [
          step.hSet('other', 'a', '1'),
          step.hGet('slot', 'a', 'v'),
          step.return(step.ref('v')),
        ],
      });
      await expect(
        cache.atomic(wrong, { slot: 'plain', other: 'other' }),
      ).rejects.toThrow(/类型|type|WRONGTYPE/i);
      await expect(store.getValue('plain')).resolves.toBe('keep');
      await expect(store.redis.exists('other')).resolves.toBe(0);
    });
  });
});
