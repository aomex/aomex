import { describe, expect, test } from 'vitest';
import { Caching, defineAtomicFlow } from '../src';
import { CacheMemoryAdapter } from '../src/adapters/cache-memory-adapter';
import { CacheFileAdapter } from '../src/adapters/cache-file-adapter';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach } from 'vitest';

const tempDirs: string[] = [];
afterEach(() => {
  while (tempDirs.length) {
    try {
      rmSync(tempDirs.pop()!, { recursive: true, force: true });
    } catch {
      // ignore
    }
  }
});

function memory() {
  return new Caching(new CacheMemoryAdapter());
}
function file() {
  const dir = mkdtempSync(join(tmpdir(), 'aomex-flow-'));
  tempDirs.push(dir);
  return new Caching(new CacheFileAdapter({ filename: join(dir, 'c.sqlite') }));
}

const transfer = defineAtomicFlow({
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
    step.assign('to', step.num(step.ref('toRaw'))),
    step.when(step.eq(step.ref('toRaw'), null), [step.assign('to', 0)]),
    step.set('dst', step.add(step.ref('to'), 1)),
    step.return({
      ok: true,
      from: step.sub(step.ref('n'), 1),
      to: step.add(step.ref('to'), 1),
    }),
  ],
});

describe.each([
  ['memory', memory],
  ['file', file],
] as const)('defineAtomicFlow (%s)', (_name, create) => {
  test('只写一份 steps 完成多键读改写', async () => {
    const cache = create();
    await cache.adapter.setValue('a', '5');
    await cache.adapter.setValue('b', '1');
    expect(JSON.parse(await cache.atomic(transfer, { src: 'a', dst: 'b' }))).toEqual({
      ok: true,
      from: 4,
      to: 2,
    });
  });

  test('getDel / decr / compareAndSet / compareAndDel', async () => {
    const cache = create();
    const script = defineAtomicFlow({
      keys: ['left', 'right'],
      steps: (step) => [
        step.set('left', 'v1'),
        step.compareAndSet('left', 'v1', 'v2', undefined, 'cas1'),
        step.compareAndSet('left', 'nope', 'x', undefined, 'cas2'),
        step.decr('right', 'd'),
        step.set('right', '9'),
        step.decr('right', 'd2'),
        step.compareAndDel('left', 'v2', 'cad1'),
        step.getDel('right', 'gone'),
        step.return({
          cas1: step.ref('cas1'),
          cas2: step.ref('cas2'),
          d: step.ref('d'),
          d2: step.ref('d2'),
          cad1: step.ref('cad1'),
          gone: step.ref('gone'),
        }),
      ],
    });
    const raw = JSON.parse(await cache.atomic(script, { left: 'k1', right: 'k2' }));
    expect(raw).toEqual({
      cas1: true,
      cas2: false,
      d: -1,
      d2: 8,
      cad1: true,
      gone: '8',
    });
    expect(await cache.adapter.getValue('k1')).toBeNull();
    expect(await cache.adapter.getValue('k2')).toBeNull();
  });

  test('compareAndSet / compareAndDel 按规范字符串严格相等', async () => {
    const cache = create();
    await cache.adapter.setValue('one', '1');
    await cache.adapter.setValue('oneDot', '1.0');
    await cache.adapter.setValue('padded', '01');
    await cache.adapter.setValue('sci', '1e2');
    await cache.adapter.setValue('flag', 'true');
    await cache.adapter.setValue('no', 'false');
    const script = defineAtomicFlow({
      keys: ['one', 'oneDot', 'padded', 'sci', 'flag', 'no', 'gone'],
      steps: (step) => [
        step.compareAndSet('one', 1, 'swapped', undefined, 'casOne'),
        step.compareAndSet('oneDot', 1, 'swapped', undefined, 'casDot'),
        step.compareAndSet('padded', 1, 'swapped', undefined, 'casPad'),
        step.compareAndSet('sci', 100, 'swapped', undefined, 'casSci'),
        step.compareAndSet('flag', true, 'swapped', undefined, 'casTrue'),
        step.compareAndSet('no', false, 'swapped', undefined, 'casFalse'),
        step.compareAndDel('oneDot', 1, 'cadDot'),
        step.compareAndSet('gone', null, 'created', undefined, 'casNil'),
        step.return({
          casOne: step.ref('casOne'),
          casDot: step.ref('casDot'),
          casPad: step.ref('casPad'),
          casSci: step.ref('casSci'),
          casTrue: step.ref('casTrue'),
          casFalse: step.ref('casFalse'),
          cadDot: step.ref('cadDot'),
          casNil: step.ref('casNil'),
        }),
      ],
    });
    expect(
      JSON.parse(
        await cache.atomic(script, {
          one: 'one',
          oneDot: 'oneDot',
          padded: 'padded',
          sci: 'sci',
          flag: 'flag',
          no: 'no',
          gone: 'gone',
        }),
      ),
    ).toEqual({
      casOne: true,
      casDot: false,
      casPad: false,
      casSci: false,
      casTrue: true,
      casFalse: true,
      cadDot: false,
      casNil: true,
    });
    expect(await cache.adapter.getValue('one')).toBe('swapped');
    expect(await cache.adapter.getValue('oneDot')).toBe('1.0');
    expect(await cache.adapter.getValue('padded')).toBe('01');
    expect(await cache.adapter.getValue('sci')).toBe('1e2');
    expect(await cache.adapter.getValue('flag')).toBe('swapped');
    expect(await cache.adapter.getValue('no')).toBe('swapped');
    expect(await cache.adapter.getValue('gone')).toBe('created');
  });

  test('结果名可以使用 _hit、_ok、_v', async () => {
    const cache = create();
    await cache.adapter.setValue('slot', 'old');
    const script = defineAtomicFlow({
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
      JSON.parse(await cache.atomic(script, { slot: 'slot', fresh: 'fresh' })),
    ).toEqual({
      ok: true,
      hit: true,
      value: 'new',
    });
    expect(await cache.adapter.getValue('fresh')).toBe('nx');
    expect(await cache.adapter.getValue('slot')).toBeNull();
  });

  test('原子 incr 遇到非十进制整数字符串时回滚此前写入', async () => {
    const cache = create();
    const flow = defineAtomicFlow({
      keys: ['marker', 'counter'],
      steps: (step) => [
        step.set('marker', 'new'),
        step.incr('counter', 'n'),
        step.return(step.ref('n')),
      ],
    });
    for (const raw of ['', '1.0', '1e2', '0x10', '+1'] as const) {
      await cache.adapter.setValue('marker', 'old');
      await cache.adapter.setValue('counter', raw);
      await expect(
        cache.atomic(flow, { marker: 'marker', counter: 'counter' }),
      ).rejects.toThrow(/整数/);
      expect(await cache.adapter.getValue('marker')).toBe('old');
      expect(await cache.adapter.getValue('counter')).toBe(raw);
    }
  });

  test('原子 incr 接受前导零', async () => {
    const cache = create();
    await cache.adapter.setValue('counter', '030');
    const flow = defineAtomicFlow({
      keys: ['counter'],
      steps: (step) => [step.incr('counter', 'n'), step.return(step.ref('n'))],
    });
    expect(await cache.atomic(flow, { counter: 'counter' })).toBe('31');
    expect(await cache.adapter.getValue('counter')).toBe('31');
  });

  test('未声明键名 / 空 steps / 未赋值 ref 在定义期抛错', () => {
    expect(() =>
      defineAtomicFlow({
        keys: ['only'],
        steps: (step) => [step.get('missing' as 'only', 'x'), step.return('1')],
      }),
    ).toThrow(/未声明|undeclared/i);
    expect(() => defineAtomicFlow({ keys: [], steps: () => [] })).toThrow(/steps|空/i);
    expect(() =>
      defineAtomicFlow({
        keys: ['only'],
        steps: (step) => [step.return({ a: step.ref('missing') })],
      }),
    ).toThrow(/ref|未赋/i);
  });

  test('ZSET：zAdd / zCard / zRange / 同 member 覆盖 score / 负 rank 裁剪', async () => {
    const cache = create();
    const flow = defineAtomicFlow({
      keys: ['bucket'],
      argv: ['now', 'startTime', 'limit'],
      steps: (step) => [
        step.zRemRangeByScore('bucket', 0, step.num(step.argv('startTime')), 'trimmed'),
        step.zAdd('bucket', step.num(step.argv('now')), step.argv('now'), 'added'),
        step.zCard('bucket', 'card'),
        step.zRange('bucket', 0, 0, 'oldest'),
        step.zRange('bucket', -1, -1, 'newest'),
        step.zRemRangeByRank(
          'bucket',
          0,
          step.sub(0, step.add(step.num(step.argv('limit')), 1)),
          'rankTrim',
        ),
        step.zCard('bucket', 'after'),
        step.pexpire('bucket', 60_000, 'exp'),
        step.return({
          trimmed: step.ref('trimmed'),
          added: step.ref('added'),
          card: step.ref('card'),
          oldest: step.ref('oldest'),
          newest: step.ref('newest'),
          rankTrim: step.ref('rankTrim'),
          after: step.ref('after'),
          exp: step.ref('exp'),
        }),
      ],
    });

    const empty = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zRange('bucket', 0, 0, 'first'),
        step.zCard('bucket', 'card'),
        step.return({ first: step.ref('first'), card: step.ref('card') }),
      ],
    });
    expect(JSON.parse(await cache.atomic(empty, { bucket: 'z' }))).toEqual({
      first: null,
      card: 0,
    });

    expect(
      JSON.parse(
        await cache.atomic(flow, { bucket: 'z' }, { now: 100, startTime: 50, limit: 2 }),
      ),
    ).toMatchObject({
      trimmed: 0,
      added: 1,
      card: 1,
      oldest: '100',
      newest: '100',
      after: 1,
      exp: true,
    });

    expect(
      JSON.parse(
        await cache.atomic(flow, { bucket: 'z' }, { now: 200, startTime: 50, limit: 2 }),
      ),
    ).toMatchObject({ card: 2, oldest: '100', newest: '200', after: 2 });

    expect(
      JSON.parse(
        await cache.atomic(flow, { bucket: 'z' }, { now: 300, startTime: 50, limit: 2 }),
      ),
    ).toMatchObject({
      card: 3,
      oldest: '100',
      newest: '300',
      rankTrim: 1,
      after: 2,
    });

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
    // 裁剪后剩 200/300；把仍存在的 200 调到最高分
    expect(JSON.parse(await cache.atomic(overwrite, { bucket: 'z' }))).toEqual({
      added: 0,
      oldest: '300',
      newest: '200',
      card: 2,
    });
  });

  test('ZSET 与 string 类型冲突抛 wrong_type', async () => {
    const cache = create();
    await cache.adapter.setValue('s', 'plain');
    const flow = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zAdd('bucket', 1, 'm', 'added'),
        step.return(step.ref('added')),
      ],
    });
    await expect(cache.atomic(flow, { bucket: 's' })).rejects.toThrow(/类型|type/i);
  });
});

test('重复或空的键名、参数名在定义期拒绝', () => {
  expect(() =>
    defineAtomicFlow({
      keys: ['a', 'a'] as unknown as ['a', 'b'],
      steps: (step) => [step.return('1')],
    }),
  ).toThrow(/重复|duplicat/i);
  expect(() =>
    defineAtomicFlow({
      keys: [''] as unknown as ['slot'],
      steps: (step) => [step.return('1')],
    }),
  ).toThrow(/空|empty/i);
  expect(() =>
    defineAtomicFlow({
      keys: ['slot'],
      argv: ['a', 'a'] as unknown as ['a', 'b'],
      steps: (step) => [step.return('1')],
    }),
  ).toThrow(/参数名重复|argument name is duplicated/i);
  expect(() =>
    defineAtomicFlow({
      keys: ['slot'],
      argv: [''] as unknown as ['raw'],
      steps: (step) => [step.return('1')],
    }),
  ).toThrow(/参数名不能为空|argument name must not be empty/i);
  expect(() =>
    defineAtomicFlow({
      keys: ['slot'],
      argv: ['raw'],
      steps: (step) => [step.return(step.argv('missing' as 'raw'))],
    }),
  ).toThrow(/未声明的参数|undeclared argument/i);
});

test('attempt-limit 风格 consume 流程', async () => {
  const cache = memory();
  const consume = defineAtomicFlow({
    keys: ['count', 'lockout'],
    argv: ['limit', 'windowMs'],
    steps: (step) => [
      step.pttl('lockout', 'lockTtl'),
      step.when(step.gt(step.ref('lockTtl'), 0), [
        step.return({ allowed: false, retryAfter: step.ref('lockTtl') }),
      ]),
      step.incr('count', 'count'),
      step.when(step.eq(step.ref('count'), 1), [step.pexpire('count', 60_000)]),
      step.when(step.eq(step.ref('count'), step.num(step.argv('limit'))), [
        step.setNx('lockout', '1', step.num(step.argv('windowMs')), 'locked'),
        step.pexpire('count', step.num(step.argv('windowMs'))),
        step.return({
          allowed: true,
          remaining: 0,
          count: step.ref('count'),
          locked: step.ref('locked'),
        }),
      ]),
      step.return({
        allowed: true,
        remaining: step.sub(step.num(step.argv('limit')), step.ref('count')),
        count: step.ref('count'),
        locked: false,
      }),
    ],
  });

  const keys = { count: 'c', lockout: 'l' };
  const argv = { limit: 2, windowMs: 30_000 };
  expect(JSON.parse(await cache.atomic(consume, keys, argv))).toEqual({
    allowed: true,
    remaining: 1,
    count: 1,
    locked: false,
  });
  expect(JSON.parse(await cache.atomic(consume, keys, argv))).toMatchObject({
    allowed: true,
    remaining: 0,
    count: 2,
    locked: true,
  });
  expect(JSON.parse(await cache.atomic(consume, keys, argv))).toMatchObject({
    allowed: false,
  });
});
