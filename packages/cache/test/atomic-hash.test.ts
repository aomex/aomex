import { afterEach, describe, expect, test } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Caching, defineAtomicFlow } from '../src';
import { CacheFileAdapter } from '../src/adapters/cache-file-adapter';
import { adapterMatrix } from './helper/adapter-matrix';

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

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const readField = defineAtomicFlow({
  keys: ['slot'],
  argv: ['field'],
  steps: (step) => [
    step.hGet('slot', step.argv('field'), 'got'),
    step.pttl('slot', 'ttl'),
    step.return({ got: step.ref('got'), ttl: step.ref('ttl') }),
  ],
});

async function hashField(cache: Caching, key: string, field: string) {
  return JSON.parse(await cache.atomic(readField, { slot: key }, { field })) as {
    got: string | null;
    ttl: number;
  };
}

const mutate = defineAtomicFlow({
  keys: ['slot'],
  argv: ['field', 'value'],
  steps: (step) => [
    step.hSet('slot', step.argv('field'), step.argv('value')),
    step.hGet('slot', step.argv('field'), 'got'),
    step.hGet('slot', 'missing', 'absent'),
    step.return({
      got: step.ref('got'),
      absent: step.ref('absent'),
    }),
  ],
});

describe.each(adapterMatrix('aomex-hash-'))('HASH 边界 (%s)', (_name, create) => {
  test('写入、读取、缺字段为 null', async () => {
    const cache = create();
    expect(
      JSON.parse(
        await cache.atomic(mutate, { slot: 'h' }, { field: 'count', value: '2' }),
      ),
    ).toEqual({
      got: '2',
      absent: null,
    });
    expect(
      JSON.parse(
        await cache.atomic(mutate, { slot: 'h' }, { field: 'count', value: '4' }),
      ),
    ).toEqual({ got: '4', absent: null });
    await expect(cache.adapter.getValue('h')).rejects.toThrow(/类型|type/i);
  });

  test('hGetDel 只删该字段；删光后整键消失', async () => {
    const cache = create();
    const flow = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'a', '1'),
        step.hSet('slot', 'b', '2'),
        step.hGetDel('slot', 'a', 'gone'),
        step.hGet('slot', 'b', 'kept'),
        step.hGetDel('slot', 'a', 'again'),
        step.hGetDel('slot', 'b', 'last'),
        step.pttl('slot', 'ttl'),
        step.return({
          gone: step.ref('gone'),
          kept: step.ref('kept'),
          again: step.ref('again'),
          last: step.ref('last'),
          ttl: step.ref('ttl'),
        }),
      ],
    });
    expect(JSON.parse(await cache.atomic(flow, { slot: 'h' }))).toEqual({
      gone: '1',
      kept: '2',
      again: null,
      last: '2',
      ttl: -2,
    });
    expect(await cache.adapter.getValue('h')).toBeNull();
  });

  test('后续 hSet 保留已有 TTL', async () => {
    const cache = create();
    const open = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'count', '1'),
        step.pexpire('slot', 60_000),
        step.return('1'),
      ],
    });
    await cache.atomic(open, { slot: 'h' });
    const before = await cache.ttl('h');
    const again = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'count', '2'),
        step.pttl('slot', 'ttl'),
        step.return(step.ref('ttl')),
      ],
    });
    const ttl = JSON.parse(await cache.atomic(again, { slot: 'h' })) as number;
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(before);
    expect(before).toBeGreaterThan(50_000);
  });

  test('字符串键上做哈希操作抛类型错误并回滚', async () => {
    const cache = create();
    await cache.adapter.setValue('s', 'plain', 60_000);
    const flow = defineAtomicFlow({
      keys: ['slot', 'other'],
      steps: (step) => [
        step.hSet('other', 'a', '1'),
        step.hGet('slot', 'a', 'v'),
        step.return(step.ref('v')),
      ],
    });
    await expect(cache.atomic(flow, { slot: 's', other: 'other' })).rejects.toThrow(
      /类型|type/i,
    );
    expect(await cache.adapter.getValue('s')).toBe('plain');
    expect(await cache.adapter.getValue('other')).toBeNull();
    expect(await cache.ttl('s')).toBeGreaterThan(0);
  });

  test('读和取走不会创建键，写入会创建且没有 TTL', async () => {
    const cache = create();
    const peek = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hGet('slot', 'a', 'v'),
        step.hGetDel('slot', 'a', 'gone'),
        step.pttl('slot', 'ttl'),
        step.return({ v: step.ref('v'), gone: step.ref('gone'), ttl: step.ref('ttl') }),
      ],
    });
    expect(JSON.parse(await cache.atomic(peek, { slot: 'h' }))).toEqual({
      v: null,
      gone: null,
      ttl: -2,
    });
    expect(await cache.adapter.existsKey('h')).toBe(false);

    const born = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'n', '-3'),
        step.hGet('slot', 'n', 'n'),
        step.pttl('slot', 'ttl'),
        step.hGet('slot', 'missing', 'miss'),
        step.return({ n: step.ref('n'), ttl: step.ref('ttl'), miss: step.ref('miss') }),
      ],
    });
    expect(JSON.parse(await cache.atomic(born, { slot: 'h' }))).toEqual({
      n: '-3',
      ttl: -1,
      miss: null,
    });
    expect((await hashField(cache, 'h', 'n')).got).toBe('-3');
    await expect(cache.adapter.getValue('h')).rejects.toThrow(/类型|type/i);
  });

  test('空串和缺失不是一回事；标量按字符串落库', async () => {
    const cache = create();
    const flow = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'pad', '01'),
        step.hSet('slot', 'dot', '1.0'),
        step.hSet('slot', 'sci', '1e2'),
        step.hSet('slot', 'plus', '+1'),
        step.hSet('slot', 'flag', true),
        step.hSet('slot', 'no', false),
        step.hSet('slot', 'nil', null),
        step.hSet('slot', 'empty', ''),
        step.hSet('slot', 'num', 1),
        step.hGet('slot', 'pad', 'pad'),
        step.hGet('slot', 'dot', 'dot'),
        step.hGet('slot', 'sci', 'sci'),
        step.hGet('slot', 'plus', 'plus'),
        step.hGet('slot', 'flag', 'flag'),
        step.hGet('slot', 'no', 'no'),
        step.hGet('slot', 'nil', 'nullText'),
        step.hGet('slot', 'empty', 'empty'),
        step.hGet('slot', 'missing', 'missing'),
        step.hGet('slot', 'num', 'num'),
        step.when(
          step.eq(step.ref('pad'), 1),
          [step.assign('padEq', true)],
          [step.assign('padEq', false)],
        ),
        step.when(
          step.eq(step.ref('dot'), 1),
          [step.assign('dotEq', true)],
          [step.assign('dotEq', false)],
        ),
        step.when(
          step.eq(step.ref('flag'), true),
          [step.assign('flagEq', true)],
          [step.assign('flagEq', false)],
        ),
        step.when(
          step.eq(step.ref('nullText'), null),
          [step.assign('nilEq', true)],
          [step.assign('nilEq', false)],
        ),
        step.when(
          step.eq(step.ref('empty'), null),
          [step.assign('emptyEq', true)],
          [step.assign('emptyEq', false)],
        ),
        step.when(
          step.eq(step.ref('missing'), null),
          [step.assign('missingEq', true)],
          [step.assign('missingEq', false)],
        ),
        step.hGetDel('slot', 'empty', 'gone'),
        step.hGetDel('slot', 'empty', 'again'),
        step.return({
          pad: step.ref('pad'),
          dot: step.ref('dot'),
          sci: step.ref('sci'),
          plus: step.ref('plus'),
          flag: step.ref('flag'),
          no: step.ref('no'),
          nil: step.ref('nullText'),
          empty: step.ref('empty'),
          missing: step.ref('missing'),
          num: step.ref('num'),
          padEq: step.ref('padEq'),
          dotEq: step.ref('dotEq'),
          flagEq: step.ref('flagEq'),
          nilEq: step.ref('nilEq'),
          emptyEq: step.ref('emptyEq'),
          missingEq: step.ref('missingEq'),
          gone: step.ref('gone'),
          again: step.ref('again'),
        }),
      ],
    });
    expect(JSON.parse(await cache.atomic(flow, { slot: 'h' }))).toEqual({
      pad: '01',
      dot: '1.0',
      sci: '1e2',
      plus: '+1',
      flag: 'true',
      no: 'false',
      nil: 'null',
      empty: '',
      missing: null,
      num: '1',
      padEq: true,
      dotEq: true,
      flagEq: false,
      nilEq: false,
      emptyEq: false,
      missingEq: true,
      gone: '',
      again: null,
    });
    expect((await hashField(cache, 'h', 'num')).got).toBe('1');
    expect((await hashField(cache, 'h', 'pad')).got).toBe('01');
    expect((await hashField(cache, 'h', 'plus')).got).toBe('+1');
    expect((await hashField(cache, 'h', 'empty')).got).toBeNull();
  });

  test('返回对象里的 num 字段不会被收成单个数字', async () => {
    const cache = create();
    const flow = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'num', '4'),
        step.hGet('slot', 'num', 'num'),
        step.return({ num: step.ref('num'), keep: true }),
      ],
    });
    expect(JSON.parse(await cache.atomic(flow, { slot: 'h' }))).toEqual({
      num: '4',
      keep: true,
    });
  });

  test('字段名先转成字符串；缺失值再拿去当字段名会写成 null', async () => {
    const cache = create();
    const flow = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.assign('seq', '1'),
        step.hSet('slot', step.ref('seq'), step.ref('seq')),
        step.hGet('slot', 'missing', 'miss'),
        step.hSet('slot', step.ref('miss'), 'from-null'),
        step.hSet('slot', true, 'from-bool'),
        step.hSet('slot', '', 'from-empty'),
        step.hGet('slot', '1', 'byNum'),
        step.hGet('slot', 'null', 'byNull'),
        step.hGet('slot', 'true', 'byBool'),
        step.hGet('slot', '', 'byEmpty'),
        step.hSet('slot', '1', '2'),
        step.hGet('slot', '1', 'next'),
        step.return({
          byNum: step.ref('byNum'),
          byNull: step.ref('byNull'),
          byBool: step.ref('byBool'),
          byEmpty: step.ref('byEmpty'),
          next: step.ref('next'),
        }),
      ],
    });
    expect(JSON.parse(await cache.atomic(flow, { slot: 'h' }))).toEqual({
      byNum: '1',
      byNull: 'from-null',
      byBool: 'from-bool',
      byEmpty: 'from-empty',
      next: '2',
    });
  });

  test('特殊字段名和值按原样往返，不影响其它键', async () => {
    const cache = create();
    await cache.adapter.setValue('other', 'safe');
    const put = defineAtomicFlow({
      keys: ['slot'],
      argv: ['field', 'value'],
      steps: (step) => [
        step.hSet('slot', step.argv('field'), step.argv('value')),
        step.hGet('slot', step.argv('field'), 'got'),
        step.hGet('slot', 'no-such', 'miss'),
        step.return({ got: step.ref('got'), miss: step.ref('miss') }),
      ],
    });
    const samples = [
      ['plain', 'v'],
      ['', 'empty-field'],
      ['__proto__', 'p'],
      ['constructor', 'c'],
      ['toString', 't'],
      ['quote', 'a"b\\c\nd'],
      ['nul', '雪\u0000花'],
      ['sql', "'; DELETE FROM cache; --"],
    ] as const;
    for (const [field, value] of samples) {
      expect(
        JSON.parse(await cache.atomic(put, { slot: 'h' }, { field, value })),
      ).toEqual({
        got: value,
        miss: null,
      });
    }
    for (const [field, value] of samples) {
      expect((await hashField(cache, 'h', field)).got).toBe(value);
    }
    expect(await cache.adapter.getValue('other')).toBe('safe');
  });

  test('后续写入和删除字段保留 TTL；过期后按缺键重建且不继承 TTL', async () => {
    const cache = create();
    const open = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'a', '1'),
        step.hSet('slot', 'b', 'keep'),
        step.pexpire('slot', 60_000),
        step.return('1'),
      ],
    });
    await cache.atomic(open, { slot: 'h' });
    const before = await cache.ttl('h');
    const touch = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'a', '2'),
        step.hSet('slot', 'c', '3'),
        step.hGetDel('slot', 'b', 'gone'),
        step.pttl('slot', 'ttl'),
        step.return({ gone: step.ref('gone'), ttl: step.ref('ttl') }),
      ],
    });
    const touched = JSON.parse(await cache.atomic(touch, { slot: 'h' }));
    expect(touched).toMatchObject({ gone: 'keep' });
    expect(touched.ttl).toBeGreaterThan(0);
    expect(touched.ttl).toBeLessThanOrEqual(before);
    expect(before).toBeGreaterThan(50_000);
    expect((await hashField(cache, 'h', 'c')).got).toBe('3');

    const clear = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hGetDel('slot', 'a', 'a'),
        step.hGetDel('slot', 'c', 'c'),
        step.pttl('slot', 'ttl'),
        step.return({ a: step.ref('a'), c: step.ref('c'), ttl: step.ref('ttl') }),
      ],
    });
    expect(JSON.parse(await cache.atomic(clear, { slot: 'h' }))).toEqual({
      a: '2',
      c: '3',
      ttl: -2,
    });
    expect(await cache.adapter.existsKey('h')).toBe(false);

    const brief = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'a', 'old'),
        step.pexpire('slot', 40),
        step.return('1'),
      ],
    });
    await cache.atomic(brief, { slot: 'gone' });
    await sleep(80);
    expect(await hashField(cache, 'gone', 'a')).toEqual({ got: null, ttl: -2 });
    expect(await cache.adapter.existsKey('gone')).toBe(false);
    const again = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'n', '4'),
        step.hGet('slot', 'n', 'n'),
        step.pttl('slot', 'ttl'),
        step.return({ n: step.ref('n'), ttl: step.ref('ttl') }),
      ],
    });
    expect(JSON.parse(await cache.atomic(again, { slot: 'gone' }))).toEqual({
      n: '4',
      ttl: -1,
    });
  });

  test('哈希与 string / list / zset 互操作都拒绝，原值保留', async () => {
    const cache = create();
    await cache.adapter.setValue('s', 'plain', 60_000);
    await cache.adapter.leftPushValue('list', 'a', 'b');
    const seedZ = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zAdd('bucket', 1, 'm', 'added'),
        step.return(step.ref('added')),
      ],
    });
    await cache.atomic(seedZ, { bucket: 'z' });
    const seedH = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'a', '1'),
        step.hSet('slot', 'b', 'keep'),
        step.return('1'),
      ],
    });
    await cache.atomic(seedH, { slot: 'h' });

    const hashOps = [
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.hGet('slot', 'a', 'v'), step.return(step.ref('v'))],
      }),
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.hSet('slot', 'x', '1'), step.return('1')],
      }),
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.hGetDel('slot', 'a', 'v'), step.return(step.ref('v'))],
      }),
    ];
    for (const key of ['s', 'list', 'z']) {
      for (const flow of hashOps) {
        await expect(cache.atomic(flow, { slot: key })).rejects.toThrow(/类型|type/i);
      }
    }
    expect(await cache.adapter.getValue('s')).toBe('plain');
    expect(await cache.ttl('s')).toBeGreaterThan(0);
    expect(await cache.adapter.rightPopValue('list')).toBe('b');
    expect(await cache.adapter.rightPopValue('list')).toBe('a');
    const zHead = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zCard('bucket', 'card'),
        step.zRange('bucket', 0, 0, 'oldest'),
        step.return({ card: step.ref('card'), oldest: step.ref('oldest') }),
      ],
    });
    expect(JSON.parse(await cache.atomic(zHead, { bucket: 'z' }))).toEqual({
      card: 1,
      oldest: 'm',
    });

    const onHash = [
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.get('slot', 'v'), step.return(step.ref('v'))],
      }),
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.incr('slot', 'n'), step.return(step.ref('n'))],
      }),
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.decr('slot', 'n'), step.return(step.ref('n'))],
      }),
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.getDel('slot', 'v'), step.return(step.ref('v'))],
      }),
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.compareAndSet('slot', '1', '2', undefined, 'ok'),
          step.return(step.ref('ok')),
        ],
      }),
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.compareAndDel('slot', '1', 'ok'),
          step.return(step.ref('ok')),
        ],
      }),
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.zAdd('slot', 1, 'm', 'added'),
          step.return(step.ref('added')),
        ],
      }),
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.zCard('slot', 'card'), step.return(step.ref('card'))],
      }),
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.zRange('slot', 0, 0, 'm'), step.return(step.ref('m'))],
      }),
    ];
    for (const flow of onHash) {
      await expect(cache.atomic(flow, { slot: 'h' })).rejects.toThrow(/类型|type/i);
    }
    await expect(cache.adapter.getValue('h')).rejects.toThrow(/类型|type/i);
    await expect(cache.adapter.increaseValue('h')).rejects.toThrow(/类型|type/i);
    await expect(cache.adapter.decreaseValue('h')).rejects.toThrow(/类型|type/i);
    await expect(cache.adapter.leftPushValue('h', 'x')).rejects.toThrow(/类型|type/i);
    await expect(cache.adapter.rightPopValue('h')).rejects.toThrow(/类型|type/i);
    await expect(cache.adapter.getAndDeleteValue('h')).rejects.toThrow(/类型|type/i);
    expect(await cache.adapter.existsKey('h')).toBe(true);
    expect((await hashField(cache, 'h', 'a')).got).toBe('1');
    expect((await hashField(cache, 'h', 'b')).got).toBe('keep');
  });

  test('SET 覆盖哈希为字符串；SET NX 遇到哈希返回 false', async () => {
    const cache = create();
    const seed = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [step.hSet('slot', 'a', '1'), step.return('1')],
    });
    await cache.atomic(seed, { slot: 'h' });
    await cache.atomic(seed, { slot: 'xx' });
    await cache.atomic(seed, { slot: 'plain' });
    await cache.atomic(seed, { slot: 'exist' });
    expect(await cache.adapter.setNotExistValue('h', 'no')).toBe(false);

    const nx = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.setNx('slot', 'nope', undefined, 'ok'),
        step.return(step.ref('ok')),
      ],
    });
    expect(await cache.atomic(nx, { slot: 'h' })).toBe('false');
    expect((await hashField(cache, 'h', 'a')).got).toBe('1');

    const xx = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.setXx('slot', 'now', undefined, 'ok'),
        step.return(step.ref('ok')),
      ],
    });
    expect(await cache.atomic(xx, { slot: 'xx' })).toBe('true');
    expect(await cache.adapter.getValue('xx')).toBe('now');
    await expect(cache.atomic(seed, { slot: 'xx' })).rejects.toThrow(/类型|type/i);

    const replace = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.set('slot', 'via-set'),
        step.get('slot', 'v'),
        step.return(step.ref('v')),
      ],
    });
    expect(await cache.atomic(replace, { slot: 'plain' })).toBe('via-set');
    expect(await cache.adapter.setExistValue('exist', 'via-xx')).toBe(true);
    expect(await cache.adapter.getValue('exist')).toBe('via-xx');
    expect(await cache.adapter.setValue('h', 'replaced')).toBe(true);
    expect(await cache.adapter.getValue('h')).toBe('replaced');
  });

  test('删光哈希后同一键可以改作字符串、列表或有序集合', async () => {
    const cache = create();
    const toString = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'a', '1'),
        step.del('slot'),
        step.set('slot', 's'),
        step.get('slot', 'v'),
        step.return(step.ref('v')),
      ],
    });
    expect(await cache.atomic(toString, { slot: 'hs' })).toBe('s');
    const hashGet = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [step.hGet('slot', 'a', 'v'), step.return(step.ref('v'))],
    });
    await expect(cache.atomic(hashGet, { slot: 'hs' })).rejects.toThrow(/类型|type/i);

    const toHash = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.set('slot', 's'),
        step.del('slot'),
        step.hSet('slot', 'n', '2'),
        step.hGet('slot', 'n', 'got'),
        step.return(step.ref('got')),
      ],
    });
    expect(await cache.atomic(toHash, { slot: 'sh' })).toBe('2');
    await expect(cache.adapter.getValue('sh')).rejects.toThrow(/类型|type/i);

    const zToHash = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.zAdd('slot', 1, 'm', 'added'),
        step.del('slot'),
        step.hSet('slot', 'a', '1'),
        step.hGet('slot', 'a', 'got'),
        step.return(step.ref('got')),
      ],
    });
    expect(await cache.atomic(zToHash, { slot: 'zh' })).toBe('1');
    const zCard = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [step.zCard('slot', 'card'), step.return(step.ref('card'))],
    });
    await expect(cache.atomic(zCard, { slot: 'zh' })).rejects.toThrow(/类型|type/i);

    const take = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'a', '1'),
        step.hGetDel('slot', 'a', 'gone'),
        step.return(step.ref('gone')),
      ],
    });
    expect(await cache.atomic(take, { slot: 'gone' })).toBe('1');
    expect(await cache.adapter.existsKey('gone')).toBe(false);
    expect(await cache.adapter.leftPushValue('gone', 'item')).toBe(true);
    expect(await cache.adapter.rightPopValue('gone')).toBe('item');
  });

  test('同一流程改哈希、字符串和有序集合，失败则全部回滚', async () => {
    const cache = create();
    await cache.adapter.setValue('s', 'plain', 60_000);
    const seedZ = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zAdd('bucket', 1, 'm', 'added'),
        step.return(step.ref('added')),
      ],
    });
    await cache.atomic(seedZ, { bucket: 'z' });
    const seedH = defineAtomicFlow({
      keys: ['slot'],
      steps: (step) => [
        step.hSet('slot', 'a', '1'),
        step.hSet('slot', 'b', 'keep'),
        step.return('1'),
      ],
    });
    await cache.atomic(seedH, { slot: 'h' });
    const ttlBefore = await cache.ttl('s');
    const boom = defineAtomicFlow({
      keys: ['hash', 'text', 'rank'],
      steps: (step) => [
        step.hSet('hash', 'a', '9'),
        step.hSet('hash', 'c', 'new'),
        step.hGetDel('hash', 'b', 'gone'),
        step.set('text', 'changed'),
        step.zAdd('rank', 9, 'x', 'added'),
        step.hGet('text', 'a', 'v'),
        step.return(step.ref('v')),
      ],
    });
    await expect(cache.atomic(boom, { hash: 'h', text: 's', rank: 'z' })).rejects.toThrow(
      /类型|type/i,
    );
    expect((await hashField(cache, 'h', 'a')).got).toBe('1');
    expect((await hashField(cache, 'h', 'b')).got).toBe('keep');
    expect((await hashField(cache, 'h', 'c')).got).toBeNull();
    expect(await cache.adapter.getValue('s')).toBe('plain');
    expect(await cache.ttl('s')).toBeGreaterThan(0);
    expect(await cache.ttl('s')).toBeLessThanOrEqual(ttlBefore);
    const zHead = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zCard('bucket', 'card'),
        step.zRange('bucket', 0, 0, 'oldest'),
        step.return({ card: step.ref('card'), oldest: step.ref('oldest') }),
      ],
    });
    expect(JSON.parse(await cache.atomic(zHead, { bucket: 'z' }))).toEqual({
      card: 1,
      oldest: 'm',
    });
  });

  test('两个键名指向同一哈希时连续写入，失败则整段回滚', async () => {
    const cache = create();
    const ok = defineAtomicFlow({
      keys: ['left', 'right'],
      steps: (step) => [
        step.hSet('left', 'n', '1'),
        step.hSet('right', 'n', '2'),
        step.hGet('right', 'n', 'b'),
        step.return(step.ref('b')),
      ],
    });
    expect(await cache.atomic(ok, { left: 'same', right: 'same' })).toBe('2');
    const boom = defineAtomicFlow({
      keys: ['left', 'right'],
      steps: (step) => [
        step.hSet('left', 'n', '9'),
        step.hSet('right', 'other', 'x'),
        step.assign('bad', step.num('nope')),
        step.return(step.ref('bad')),
      ],
    });
    await expect(cache.atomic(boom, { left: 'same', right: 'same' })).rejects.toThrow(
      /数字|number/i,
    );
    expect((await hashField(cache, 'same', 'n')).got).toBe('2');
    expect((await hashField(cache, 'same', 'other')).got).toBeNull();
  });
});

test('损坏的 hash JSON 拒绝且不删行，空对象可以接着写', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'aomex-hash-dirty-'));
  tempDirs.push(dir);
  const adapter = new CacheFileAdapter({ filename: join(dir, 'c.sqlite') });
  const cache = new Caching(adapter);
  const read = defineAtomicFlow({
    keys: ['slot'],
    steps: (step) => [step.hGet('slot', 'a', 'v'), step.return(step.ref('v'))],
  });
  const write = defineAtomicFlow({
    keys: ['slot'],
    steps: (step) => [
      step.hSet('slot', 'a', '1'),
      step.hSet('slot', 'n', '1'),
      step.return('1'),
    ],
  });
  const bad = [
    'not-json',
    '[]',
    'null',
    '1',
    '"x"',
    'true',
    '{"a":1}',
    '{"a":"1","b":2}',
    '{"a":null}',
    '{"a":true}',
    '{"a":{"b":"c"}}',
    '{"a":[]}',
  ];
  for (const value of bad) {
    adapter['write']('h', value, 'hash');
    await expect(cache.atomic(read, { slot: 'h' })).rejects.toThrow(/类型|type/i);
    await expect(cache.atomic(write, { slot: 'h' })).rejects.toThrow(/类型|type/i);
    expect(await adapter.existsKey('h')).toBe(true);
  }
  adapter['write']('h', '{}', 'hash');
  expect(await hashField(cache, 'h', 'a')).toEqual({ got: null, ttl: -1 });
  const fill = defineAtomicFlow({
    keys: ['slot'],
    steps: (step) => [
      step.hSet('slot', 'n', '1'),
      step.hGet('slot', 'n', 'n'),
      step.return(step.ref('n')),
    ],
  });
  expect(await cache.atomic(fill, { slot: 'h' })).toBe('1');
  expect((await hashField(cache, 'h', 'n')).got).toBe('1');
  await expect(cache.adapter.getValue('h')).rejects.toThrow(/类型|type/i);
  await adapter.disconnect();
});
