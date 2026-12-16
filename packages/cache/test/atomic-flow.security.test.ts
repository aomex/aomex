import { describe, expect, test } from 'vitest';
import { defineAtomicFlow } from '../src';
import { adapterMatrix } from './helper/adapter-matrix';

describe.each(adapterMatrix('aomex-flow-sec-'))(
  'atomic flow 攻防 (%s)',
  (_name, create) => {
    test('argv 只作数据，不能改写其它键', async () => {
      const cache = create();
      await cache.adapter.setValue('other', 'safe');
      const echo = defineAtomicFlow({
        keys: ['slot'],
        argv: ['payload'],
        steps: (step) => [
          step.set('slot', step.argv('payload')),
          step.return(step.argv('payload')),
        ],
      });
      const evil = "'; redis.call('DEL', 'other') --\n";
      expect(await cache.atomic(echo, { slot: 'target' }, { payload: evil })).toBe(evil);
      expect(await cache.adapter.getValue('target')).toBe(evil);
      expect(await cache.adapter.getValue('other')).toBe('safe');
    });

    test('中途失败回滚已写入', async () => {
      const cache = create();
      await cache.adapter.setValue('n', 'nope');
      const boom = defineAtomicFlow({
        keys: ['slot'],
        argv: ['raw'],
        steps: (step) => [step.set('slot', 'changed'), step.return(step.argv('raw'))],
      });
      await expect(cache.adapter.runAtomicScript(boom, ['n'], [])).rejects.toThrow(
        /ARGV|下标|index/i,
      );
      expect(await cache.adapter.getValue('n')).toBe('nope');
    });

    test('非数字比较失败且不改写', async () => {
      const cache = create();
      await cache.adapter.setValue('n', '1');
      const script = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.get('slot', 'cur'),
          step.when(step.gt(step.ref('cur'), '1abc'), [step.set('slot', 'hacked')]),
          step.return('ok'),
        ],
      });
      await expect(cache.atomic(script, { slot: 'n' })).rejects.toThrow(/数字|number/i);
      expect(await cache.adapter.getValue('n')).toBe('1');
    });

    test('空串不等于 0；缺失键不等于字符串 nil', async () => {
      const cache = create();
      await cache.adapter.setValue('empty', '');
      const script = defineAtomicFlow({
        keys: ['filled', 'gone'],
        steps: (step) => [
          step.get('filled', 'empty'),
          step.get('gone', 'missing'),
          step.assign('emptyIsZero', false),
          step.when(step.eq(step.ref('empty'), 0), [step.assign('emptyIsZero', true)]),
          step.compareAndSet('gone', 'nil', 'x', undefined, 'casNil'),
          step.return({
            emptyIsZero: step.ref('emptyIsZero'),
            missing: step.ref('missing'),
            casNil: step.ref('casNil'),
          }),
        ],
      });
      expect(
        JSON.parse(await cache.atomic(script, { filled: 'empty', gone: 'gone' })),
      ).toEqual({
        emptyIsZero: false,
        missing: null,
        casNil: false,
      });
      expect(await cache.adapter.getValue('gone')).toBeNull();
    });

    test('分支内赋值能写回外层变量', async () => {
      const cache = create();
      const script = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.assign('remain', -1),
          step.when(step.lt(step.ref('remain'), 0), [step.assign('remain', 30)]),
          step.return({ remain: step.ref('remain') }),
        ],
      });
      expect(JSON.parse(await cache.atomic(script, { slot: 'k' }))).toEqual({
        remain: 30,
      });
    });

    test('return 对象保留 null；非法 px 回滚', async () => {
      const cache = create();
      await cache.adapter.setValue('k', 'old');
      const keepNull = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.get('slot', 'v'),
          step.return({ v: step.ref('v'), extra: null }),
        ],
      });
      expect(JSON.parse(await cache.atomic(keepNull, { slot: 'missing' }))).toEqual({
        v: null,
        extra: null,
      });

      const badPx = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.set('slot', 'new', 0), step.return('ok')],
      });
      await expect(cache.atomic(badPx, { slot: 'k' })).rejects.toThrow(/过期|expiry|px/i);
      expect(await cache.adapter.getValue('k')).toBe('old');
    });

    test('过期键 setXx 不复活', async () => {
      const cache = create();
      await cache.adapter.setValue('gone', 'old', 1);
      await new Promise((resolve) => setTimeout(resolve, 5));
      const script = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.setXx('slot', 'v', undefined, 'ok'),
          step.return({ ok: step.ref('ok') }),
        ],
      });
      expect(JSON.parse(await cache.atomic(script, { slot: 'gone' }))).toEqual({
        ok: false,
      });
      expect(await cache.adapter.getValue('gone')).toBeNull();
    });

    test('没有 return 时失败且不留下写入', async () => {
      const cache = create();
      const noReturn = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.incr('slot', 'n')],
      });
      await expect(cache.atomic(noReturn, { slot: 'k' })).rejects.toThrow(/return/);
      expect(await cache.adapter.getValue('k')).toBeNull();
    });
  },
);

test('定义期拒绝单边 ref、保留字和空条件', () => {
  expect(() =>
    defineAtomicFlow({
      keys: [],
      steps: (step) => [
        step.when(step.eq(1, 1), [step.assign('onlyThen', 1)]),
        step.return({ a: step.ref('onlyThen') }),
      ],
    }),
  ).toThrow(/ref|未赋/i);

  expect(() =>
    defineAtomicFlow({
      keys: [],
      steps: (step) => [step.assign('return', 1), step.return('1')],
    }),
  ).toThrow(/ref|非法/i);

  for (const name of ['KEYS', 'ARGV', 'redis', 'cjson', 'type', 'flow_get']) {
    expect(() =>
      defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.get('slot', name), step.return('1')],
      }),
    ).toThrow(/ref|非法/i);
  }

  expect(() =>
    defineAtomicFlow({
      keys: [],
      steps: (step) => [step.when(step.and(), [step.return('1')])],
    }),
  ).toThrow(/and|空|empty/i);

  expect(() =>
    defineAtomicFlow({
      keys: [],
      steps: (step) => [step.assign('n', Number.POSITIVE_INFINITY), step.return('1')],
    }),
  ).toThrow(/数字|number/i);
});

test('两边都赋值的 ref 定义期放行', () => {
  const script = defineAtomicFlow({
    keys: [],
    steps: (step) => [
      step.when(step.eq(1, 1), [step.assign('x', 1)], [step.assign('x', 2)]),
      step.return({ x: step.ref('x') }),
    ],
  });
  expect(script.numKeys).toBe(0);
  expect(script.keyNames).toEqual([]);
});
