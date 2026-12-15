import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, test, vitest } from 'vitest';
import { Caching, defineAtomicFlow } from '../src';
import { CacheFileAdapter } from '../src/adapters/cache-file-adapter';
import { CacheMemoryAdapter } from '../src/adapters/cache-memory-adapter';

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

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length) {
    const dir = tempDirs.pop()!;
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
});

function memoryCache() {
  return new Caching(new CacheMemoryAdapter());
}

function fileCache() {
  const dir = mkdtempSync(join(tmpdir(), 'aomex-cache-atomic-'));
  tempDirs.push(dir);
  return new Caching(new CacheFileAdapter({ filename: join(dir, 'cache.sqlite') }));
}

describe.each([
  ['memory', memoryCache],
  ['file', fileCache],
] as const)('atomic (%s)', (_name, createCache) => {
  test('多键读改写一次完成', async () => {
    const cache = createCache();
    await cache.adapter.setValue('a', '5');
    await cache.adapter.setValue('b', '1');
    const raw = await cache.atomic(transferFlow, { src: 'a', dst: 'b' });
    expect(JSON.parse(raw)).toEqual({ ok: true, from: 4, to: 2 });
    expect(await cache.adapter.getValue('a')).toBe('4');
    expect(await cache.adapter.getValue('b')).toBe('2');
  });

  test('并发 transfer 不丢不重', async () => {
    const cache = createCache();
    await cache.adapter.setValue('src', '20');
    await cache.adapter.setValue('dst', '0');
    const results = await Promise.all(
      Array.from({ length: 20 }, () =>
        cache.atomic(transferFlow, { src: 'src', dst: 'dst' }),
      ),
    );
    const ok = results.map((item) => JSON.parse(item) as { ok: boolean });
    expect(ok.filter((item) => item.ok)).toHaveLength(20);
    expect(await cache.adapter.getValue('src')).toBe('0');
    expect(await cache.adapter.getValue('dst')).toBe('20');
  });

  test('缺少声明的键名抛错', async () => {
    const cache = createCache();
    await expect(
      cache.atomic(transferFlow, { src: 'only' } as { src: string; dst: string }),
    ).rejects.toThrow(/缺少|missing/i);
  });

  test('传入顺序不影响键名对应关系', async () => {
    const cache = createCache();
    await cache.adapter.setValue('a', '3');
    await cache.adapter.setValue('b', '1');
    const spy = vitest.spyOn(cache.adapter, 'runAtomicScript');
    await cache.atomic(transferFlow, { dst: 'b', src: 'a' });
    expect(spy).toHaveBeenCalledWith(transferFlow, ['a', 'b'], []);
    expect(await cache.adapter.getValue('a')).toBe('2');
    expect(await cache.adapter.getValue('b')).toBe('2');
    spy.mockRestore();
  });

  test('中途抛错回滚已写入', async () => {
    const cache = createCache();
    await cache.adapter.setValue('a', '10');
    await cache.adapter.setValue('b', '0');
    const boom = defineAtomicFlow({
      keys: ['src', 'dst'],
      argv: ['raw'],
      steps: (step) => [
        step.set('src', '0'),
        step.set('dst', '10'),
        step.assign('bad', step.num(step.argv('raw'))),
        step.return(step.ref('bad')),
      ],
    });
    await expect(
      cache.atomic(boom, { src: 'a', dst: 'b' }, { raw: 'nope' }),
    ).rejects.toThrow(/数字|number/i);
    expect(await cache.adapter.getValue('a')).toBe('10');
    expect(await cache.adapter.getValue('b')).toBe('0');
  });

  test('setNx / pttl / pexpire / incr 语义', async () => {
    const cache = createCache();
    const flow = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.setNx('slot', '1', 500, 'created'),
        step.when(step.eq(step.ref('created'), false), [step.return('exists')]),
        step.incr('slot', 'n'),
        step.pttl('slot', 'ttl'),
        step.pexpire('slot', 800),
        step.return(step.ref('ttl')),
      ],
    });

    const first = await cache.atomic(flow, { slot: 'nx' });
    expect(Number(first)).toBeGreaterThan(0);
    expect(Number(first)).toBeLessThanOrEqual(500);
    expect(await cache.adapter.getValue('nx')).toBe('2');
    const ttl = await cache.adapter.ttlKey('nx');
    expect(ttl).toBeGreaterThan(500);
    expect(ttl).toBeLessThanOrEqual(800);
    expect(await cache.atomic(flow, { slot: 'nx' })).toBe('exists');
  });

  test('argv 数字与字符串均可，且按声明顺序传入', async () => {
    const cache = createCache();
    const flow = defineAtomicFlow({
      keys: ['slot'],
      argv: ['value', 'ttl'],
      steps: (step) => [
        step.set('slot', step.argv('value'), step.argv('ttl')),
        step.return(step.argv('value')),
      ],
    });
    const spy = vitest.spyOn(cache.adapter, 'runAtomicScript');
    expect(await cache.atomic(flow, { slot: 'k' }, { ttl: 1000, value: 'hello' })).toBe(
      'hello',
    );
    expect(spy).toHaveBeenCalledWith(flow, ['k'], ['hello', '1000']);
    expect(await cache.adapter.getValue('k')).toBe('hello');
    spy.mockRestore();
  });
});

test('Caching.atomic 委托 adapter.runAtomicScript', async () => {
  const cache = memoryCache();
  const spy = vitest.spyOn(cache.adapter, 'runAtomicScript');
  await cache.adapter.setValue('a', '1');
  await cache.adapter.setValue('b', '0');
  await cache.atomic(transferFlow, { src: 'a', dst: 'b' });
  expect(spy).toHaveBeenCalledTimes(1);
  spy.mockRestore();
});
