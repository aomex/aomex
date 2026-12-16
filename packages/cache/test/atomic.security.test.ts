import { describe, expect, test } from 'vitest';
import { defineAtomicFlow, guardAtomicLocal } from '../src';
import { adapterMatrix } from './helper/adapter-matrix';

describe.each(adapterMatrix('aomex-atomic-sec-'))(
  'atomic security (%s)',
  (_name, createCache) => {
    test('argv 只作数据，不能改写其它键', async () => {
      const cache = createCache();
      const flow = defineAtomicFlow({
        keys: ['slot'],
        argv: ['payload'],
        steps: (step) => [
          step.set('slot', step.argv('payload')),
          step.get('slot', 'got'),
          step.return(step.ref('got')),
        ],
      });
      const evil = "'; redis.call('DEL', 'other') --";
      await cache.adapter.setValue('other', 'safe');
      expect(await cache.atomic(flow, { slot: 'target' }, { payload: evil })).toBe(evil);
      expect(await cache.adapter.getValue('target')).toBe(evil);
      expect(await cache.adapter.getValue('other')).toBe('safe');
    });

    test('没有键名的流程碰不到已有键', async () => {
      const cache = createCache();
      await cache.adapter.setValue('x', '1');
      const flow = defineAtomicFlow({
        keys: [],
        steps: (step) => [step.return('ok')],
      });
      expect(await cache.atomic(flow, {})).toBe('ok');
      expect(await cache.adapter.getValue('x')).toBe('1');
    });

    test('对象上多出来的字段不会变成执行键', async () => {
      const cache = createCache();
      await cache.adapter.setValue('secret', 'keep');
      const flow = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [step.set('slot', '1'), step.return('ok')],
      });
      await cache.atomic(flow, { slot: 'target', secret: 'secret' } as { slot: string });
      expect(await cache.adapter.getValue('target')).toBe('1');
      expect(await cache.adapter.getValue('secret')).toBe('keep');
    });

    test('两个键名指向同一缓存键可以连续 incr，失败则整段回滚', async () => {
      const cache = createCache();
      const ok = defineAtomicFlow({
        keys: ['left', 'right'],
        steps: (step) => [
          step.incr('left', 'a'),
          step.incr('right', 'b'),
          step.return(step.ref('b')),
        ],
      });
      expect(JSON.parse(await cache.atomic(ok, { left: 'same', right: 'same' }))).toBe(2);
      expect(await cache.adapter.getValue('same')).toBe('2');

      const boom = defineAtomicFlow({
        keys: ['left', 'right'],
        steps: (step) => [
          step.incr('left', 'a'),
          step.incr('right', 'b'),
          step.assign('bad', step.num('nope')),
          step.return(step.ref('bad')),
        ],
      });
      await expect(cache.atomic(boom, { left: 'same', right: 'same' })).rejects.toThrow(
        /数字|number/i,
      );
      expect(await cache.adapter.getValue('same')).toBe('2');
    });

    test('setXx 不得复活已过期键', async () => {
      const cache = createCache();
      const flow = defineAtomicFlow({
        keys: ['slot'],
        steps: (step) => [
          step.setXx('slot', 'v', undefined, 'hit'),
          step.when(
            step.eq(step.ref('hit'), true),
            [step.return('ok')],
            [step.return('miss')],
          ),
        ],
      });
      await cache.adapter.setValue('gone', 'old', 1);
      await new Promise((resolve) => setTimeout(resolve, 5));
      expect(await cache.atomic(flow, { slot: 'gone' })).toBe('miss');
      expect(await cache.adapter.getValue('gone')).toBeNull();
    });
  },
);

test('白名单拒绝未声明键', () => {
  const guarded = guardAtomicLocal(['a', 'a'], {
    get: () => 'nope',
    set: () => {},
    setNx: () => true,
    setXx: () => true,
    del: () => {},
    getDel: () => null,
    incr: () => 1,
    decr: () => 1,
    compareAndSet: () => true,
    compareAndDel: () => true,
    pttl: () => -1,
    pexpire: () => true,
    zRemRangeByScore: () => 0,
    zCard: () => 0,
    zAdd: () => 1,
    zRange: () => null,
    zRemRangeByRank: () => 0,
    hGet: () => null,
    hSet: () => {},
    hGetDel: () => null,
  });
  expect(() => guarded.get('secret')).toThrow(/未声明|undeclared/i);
  expect(guarded.get('a')).toBe('nope');
});
