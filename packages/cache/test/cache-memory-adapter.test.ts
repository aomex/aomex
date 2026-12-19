import { describe, expect, test } from 'vitest';
import sleep from 'sleep-promise';
import { CacheMemoryAdapter } from '../src/adapters/cache-memory-adapter';

test('设置/获取', async () => {
  const store = new CacheMemoryAdapter();

  const result = await store.setValue('foo', 'bar');
  expect(result).toBeTruthy();
  await expect(store.getValue('foo')).resolves.toBe('bar');
});

test('携带过期时间', async () => {
  const store = new CacheMemoryAdapter();

  await store.setValue('foo', 'bar', 1000);
  await sleep(2000);
  await expect(store.getValue('foo')).resolves.toBeNull();
});

test('不存在才设置', async () => {
  const store = new CacheMemoryAdapter();

  await expect(store.setNotExistValue('foo', 'bar')).resolves.toBeTruthy();
  await expect(store.setNotExistValue('foo', 'bar')).resolves.toBeFalsy();
  await expect(store.setNotExistValue('foo-1', 'bar', 1000)).resolves.toBeTruthy();
  await expect(store.setNotExistValue('foo-1', 'bar')).resolves.toBeFalsy();
  await sleep(2000);
  await expect(store.setNotExistValue('foo', 'bar')).resolves.toBeFalsy();
  await expect(store.setNotExistValue('foo-1', 'bar')).resolves.toBeTruthy();
});

test('存在才设置', async () => {
  const store = new CacheMemoryAdapter();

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

test('列表键存在时 XX 可覆盖为 string', async () => {
  const store = new CacheMemoryAdapter();
  await store.leftPushValue('foo', 'a');
  await expect(store.setExistValue('foo', 'bar')).resolves.toBeTruthy();
  await expect(store.getValue('foo')).resolves.toBe('bar');
});

test('判断存在', async () => {
  const store = new CacheMemoryAdapter();

  await expect(store.existsKey('foo')).resolves.toBeFalsy();
  await store.setValue('foo', 'bar', 1000);
  await expect(store.existsKey('foo')).resolves.toBeTruthy();
  await sleep(2000);
  await expect(store.existsKey('foo')).resolves.toBeFalsy();
});

describe('自增', async () => {
  test('默认设置0', async () => {
    const store = new CacheMemoryAdapter();

    await expect(store.increaseValue('foo')).resolves.toBe(1);
    await expect(store.increaseValue('foo')).resolves.toBe(2);
  });

  test('设置初始值', async () => {
    const store = new CacheMemoryAdapter();

    await store.setValue('foo', '30');
    await expect(store.increaseValue('foo')).resolves.toBe(31);
  });

  test('INCR 支持负数与前导零，拒绝小数、空串、正号、科学计数和十六进制', async () => {
    const store = new CacheMemoryAdapter();
    await store.setValue('neg', '-2');
    await expect(store.increaseValue('neg')).resolves.toBe(-1);

    await store.setValue('zero', '030');
    await expect(store.increaseValue('zero')).resolves.toBe(31);
    await expect(store.getValue('zero')).resolves.toBe('31');

    for (const raw of ['1.5', '1.0', '1e2', '0x10', '', '+1']) {
      await store.setValue('bad', raw);
      await expect(store.increaseValue('bad')).rejects.toThrowErrorMatchingInlineSnapshot(
        `[Error: 值不是整数]`,
      );
      await expect(store.decreaseValue('bad')).rejects.toThrowErrorMatchingInlineSnapshot(
        `[Error: 值不是整数]`,
      );
      await expect(store.getValue('bad')).resolves.toBe(raw);
    }
  });

  test('INCR 拒绝超出 JS 数字范围的纯数字', async () => {
    const store = new CacheMemoryAdapter();
    for (const raw of ['9'.repeat(400), `-${'9'.repeat(400)}`]) {
      await store.setValue('bad', raw);
      await expect(store.increaseValue('bad')).rejects.toThrowErrorMatchingInlineSnapshot(
        `[Error: 值不是整数]`,
      );
      await expect(store.decreaseValue('bad')).rejects.toThrowErrorMatchingInlineSnapshot(
        `[Error: 值不是整数]`,
      );
      await expect(store.getValue('bad')).resolves.toBe(raw);
    }
  });

  test('并发', async () => {
    const store = new CacheMemoryAdapter();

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
    const store = new CacheMemoryAdapter();

    await store.setValue('foo', '"30"');
    await expect(() => store.increaseValue('foo')).rejects.toThrow();
  });

  test('自增保留过期时间', async () => {
    const store = new CacheMemoryAdapter();
    await store.setValue('foo', '1', 5000);
    await store.increaseValue('foo');
    await expect(store.ttlKey('foo')).resolves.toBeGreaterThan(3000);
    await expect(store.getValue('foo')).resolves.toBe('2');
  });

  test('expire 后再自增仍保留 TTL', async () => {
    const store = new CacheMemoryAdapter();
    await store.setValue('foo', '10');
    await store.expireKey('foo', 5000);
    await store.increaseValue('foo');
    await expect(store.ttlKey('foo')).resolves.toBeGreaterThan(3000);
    await expect(store.getValue('foo')).resolves.toBe('11');
  });

  test('对已过期 key 自增等同新建且无 TTL', async () => {
    const store = new CacheMemoryAdapter();
    await store.setValue('foo', '9', 200);
    await sleep(400);
    await expect(store.increaseValue('foo')).resolves.toBe(1);
    await expect(store.ttlKey('foo')).resolves.toBe(-1);
  });

  test('durationOnCreate 仅在结果为 1 时写入 TTL', async () => {
    const store = new CacheMemoryAdapter();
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
    const store = new CacheMemoryAdapter();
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
    const store = new CacheMemoryAdapter();
    for (const durationOnCreateMS of [1.5, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      await expect(
        store.increaseValue('foo', { durationOnCreateMS }),
      ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
      await expect(store.getValue('foo')).resolves.toBeNull();
    }
  });

  test('durationOnIncrement 非法时长在加一前失败', async () => {
    const store = new CacheMemoryAdapter();
    await store.setValue('foo', '3');
    for (const durationOnIncrementMS of [1.5, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      await expect(
        store.increaseValue('foo', { durationOnIncrementMS }),
      ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值不是整数]`);
      await expect(store.getValue('foo')).resolves.toBe('3');
    }
  });
});

describe('自减', async () => {
  test('默认设置0', async () => {
    const store = new CacheMemoryAdapter();

    await expect(store.decreaseValue('foo')).resolves.toBe(-1);
    await expect(store.decreaseValue('foo')).resolves.toBe(-2);
  });

  test('设置初始值', async () => {
    const store = new CacheMemoryAdapter();

    await store.setValue('foo', '30');
    await expect(store.decreaseValue('foo')).resolves.toBe(29);
  });
  test('并发', async () => {
    const store = new CacheMemoryAdapter();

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
    const store = new CacheMemoryAdapter();

    await store.setValue('foo', '"30"');
    await expect(() => store.decreaseValue('foo')).rejects.toThrow();
  });

  test('自减保留过期时间', async () => {
    const store = new CacheMemoryAdapter();
    await store.setValue('foo', '10', 5000);
    await store.decreaseValue('foo');
    await expect(store.ttlKey('foo')).resolves.toBeGreaterThan(3000);
    await expect(store.getValue('foo')).resolves.toBe('9');
  });
});

describe('过期时间', async () => {
  test('当缓存存在，未设置过期时间，设置成功', async () => {
    const store = new CacheMemoryAdapter();

    await store.setValue('foo', 'bar');
    await expect(store.expireKey('foo', 1000)).resolves.toBeTruthy();
    await expect(store.getValue('foo')).resolves.toBe('bar');
    await sleep(2000);
    await expect(store.getValue('foo')).resolves.toBeNull();
  });

  test('当缓存存在，已设置过期时间，设置成功', async () => {
    const store = new CacheMemoryAdapter();

    await store.setValue('foo', 'bar', 5000);
    await expect(store.expireKey('foo', 1000)).resolves.toBeTruthy();
    await expect(store.getValue('foo')).resolves.toBe('bar');
    await sleep(2000);
    await expect(store.getValue('foo')).resolves.toBeNull();
  });

  test('当缓存不存在，设置失败', async () => {
    const store = new CacheMemoryAdapter();

    await expect(store.expireKey('foo', 200)).resolves.toBeFalsy();
  });
});

describe('查看剩余时间', () => {
  test('不存在的缓存', async () => {
    const store = new CacheMemoryAdapter();
    await expect(store.ttlKey('foo')).resolves.toBe(-2);
  });

  test('过期的缓存', async () => {
    const store = new CacheMemoryAdapter();
    store.setValue('foo', 'bar', 500);
    await sleep(1000);
    await expect(store.ttlKey('foo')).resolves.toBe(-2);
  });

  test('未设置时间', async () => {
    const store = new CacheMemoryAdapter();
    store.setValue('foo', 'bar');
    await expect(store.ttlKey('foo')).resolves.toBe(-1);
  });

  test('已设置时间', async () => {
    const store = new CacheMemoryAdapter();
    store.setValue('foo', 'bar', 5000);
    await expect(store.ttlKey('foo')).resolves.toBeGreaterThan(4500);
  });
});

describe('数组操作', () => {
  test('左边推入，右边取出', async () => {
    const store = new CacheMemoryAdapter();
    await store.leftPushValue('foo', 'bar', 'baz', 'test');
    await expect(store.rightPopValue('foo')).resolves.toBe('test');
    await expect(store.rightPopValue('foo')).resolves.toBe('baz');
    await expect(store.rightPopValue('foo')).resolves.toBe('bar');
    await expect(store.rightPopValue('foo')).resolves.toBe(null);
  });

  test('不能用get获取', async () => {
    const store = new CacheMemoryAdapter();
    await store.leftPushValue('foo', 'bar');
    await expect(store.getValue('foo')).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: 值的类型不正确]`,
    );
  });

  test('可以使用exists判断', async () => {
    const store = new CacheMemoryAdapter();
    await store.leftPushValue('foo', 'bar');
    await expect(store.existsKey('foo')).resolves.toBeTruthy();
  });

  test('不能自增', async () => {
    const store = new CacheMemoryAdapter();
    await store.leftPushValue('foo', 'bar');
    await expect(store.increaseValue('foo')).rejects.toThrowErrorMatchingInlineSnapshot(
      `[Error: 值的类型不正确]`,
    );
  });

  test('列表键带 durationOnCreate 不能自增', async () => {
    const store = new CacheMemoryAdapter();
    await store.leftPushValue('foo', 'bar');
    await expect(
      store.increaseValue('foo', { durationOnCreateMS: 5_000 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值的类型不正确]`);
    await expect(store.ttlKey('foo')).resolves.toBe(-1);
    await expect(store.rightPopValue('foo')).resolves.toBe('bar');
  });

  test('列表键带 durationOnIncrement 不能自增', async () => {
    const store = new CacheMemoryAdapter();
    await store.leftPushValue('foo', 'bar');
    await expect(
      store.increaseValue('foo', { durationOnIncrementMS: 5_000 }),
    ).rejects.toThrowErrorMatchingInlineSnapshot(`[Error: 值的类型不正确]`);
    await expect(store.ttlKey('foo')).resolves.toBe(-1);
    await expect(store.rightPopValue('foo')).resolves.toBe('bar');
  });

  test('数组清空后可以自增', async () => {
    const store = new CacheMemoryAdapter();
    await store.leftPushValue('foo', 'bar');
    await store.rightPopValue('foo');
    await expect(store.increaseValue('foo')).resolves.toBe(1);
  });
});

test('原子获取并删除', async () => {
  const store = new CacheMemoryAdapter();

  await store.setValue('foo', 'bar');
  await expect(store.getAndDeleteValue('foo')).resolves.toBe('bar');
  await expect(store.getAndDeleteValue('foo')).resolves.toBeNull();
  await expect(store.existsKey('foo')).resolves.toBeFalsy();

  await expect(store.getAndDeleteValue('missing')).resolves.toBeNull();
});

test('列表存在时 NX 失败且不覆盖', async () => {
  const store = new CacheMemoryAdapter();
  await store.leftPushValue('list', 'a');
  await expect(store.setNotExistValue('list', 'b')).resolves.toBe(false);
  await expect(store.rightPopValue('list')).resolves.toBe('a');
});

test('原子获取并删除：list 类型抛错且不删除', async () => {
  const store = new CacheMemoryAdapter();
  await store.leftPushValue('foo', 'a');
  await expect(store.getAndDeleteValue('foo')).rejects.toThrow();
  await expect(store.rightPopValue('foo')).resolves.toBe('a');
});

test('原子获取并删除：并发仅一方拿到值', async () => {
  const store = new CacheMemoryAdapter();
  await store.setValue('foo', 'once');
  const results = await Promise.all(
    Array.from({ length: 20 }, () => store.getAndDeleteValue('foo')),
  );
  expect(results.filter((v) => v === 'once')).toHaveLength(1);
  expect(results.filter((v) => v === null)).toHaveLength(19);
});

test('删除缓存', async () => {
  const store = new CacheMemoryAdapter();

  await store.setValue('foo', '1');
  await store.setValue('bar', '2');
  await expect(store.deleteValue('foo')).resolves.toBeTruthy();

  await expect(store.getValue('foo')).resolves.toBeNull();
  await expect(store.getValue('bar')).resolves.toBe('2');
});

test('删除全部缓存', async () => {
  const store = new CacheMemoryAdapter();

  await store.setValue('foo', '1');
  await store.setValue('bar', '2');
  await expect(store.deleteAllValues()).resolves.toBeTruthy();

  await expect(store.getValue('foo')).resolves.toBeNull();
  await expect(store.getValue('bar')).resolves.toBeNull();
});
