import { afterEach, describe, expect, test } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Caching, defineAtomicFlow } from '../src';
import { CacheFileAdapter } from '../src/adapters/cache-file-adapter';
import { CacheMemoryAdapter } from '../src/adapters/cache-memory-adapter';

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
  const dir = mkdtempSync(join(tmpdir(), 'aomex-zset-'));
  tempDirs.push(dir);
  return new Caching(new CacheFileAdapter({ filename: join(dir, 'c.sqlite') }));
}

const zAddOne = defineAtomicFlow({
  keys: ['bucket'],
  argv: ['score', 'member'],
  steps: (step) => [
    step.zAdd('bucket', step.num(step.argv('score')), step.argv('member'), 'added'),
    step.return({ added: step.ref('added') }),
  ],
});

const zInspect = defineAtomicFlow({
  keys: ['bucket'],
  steps: (step) => [
    step.zCard('bucket', 'card'),
    step.zRange('bucket', 0, 0, 'oldest'),
    step.zRange('bucket', -1, -1, 'newest'),
    step.return({
      card: step.ref('card'),
      oldest: step.ref('oldest'),
      newest: step.ref('newest'),
    }),
  ],
});

async function seed(
  cache: Caching,
  key: string,
  entries: Array<{ score: number; member: string }>,
) {
  for (const entry of entries) {
    await cache.atomic(zAddOne, { bucket: key }, entry);
  }
}

describe.each([
  ['memory', memory],
  ['file', file],
] as const)('ZSET 边界 (%s)', (_name, create) => {
  test('缺键：zCard=0、zRange=null、zRem*=0', async () => {
    const cache = create();
    const flow = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zCard('bucket', 'card'),
        step.zRange('bucket', 0, 0, 'first'),
        step.zRemRangeByScore('bucket', 0, 100, 'byScore'),
        step.zRemRangeByRank('bucket', 0, -1, 'byRank'),
        step.return({
          card: step.ref('card'),
          first: step.ref('first'),
          byScore: step.ref('byScore'),
          byRank: step.ref('byRank'),
        }),
      ],
    });
    expect(JSON.parse(await cache.atomic(flow, { bucket: 'missing' }))).toEqual({
      card: 0,
      first: null,
      byScore: 0,
      byRank: 0,
    });
  });

  test('同分按 member 字典序；zRange 越界为 null', async () => {
    const cache = create();
    await seed(cache, 'z', [
      { score: 1, member: 'b' },
      { score: 1, member: 'a' },
      { score: 1, member: 'c' },
    ]);
    expect(JSON.parse(await cache.atomic(zInspect, { bucket: 'z' }))).toEqual({
      card: 3,
      oldest: 'a',
      newest: 'c',
    });

    const range = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zRange('bucket', 1, 1, 'mid'),
        step.zRange('bucket', 10, 10, 'oob'),
        step.zRange('bucket', 2, 0, 'inverted'),
        step.return({
          mid: step.ref('mid'),
          oob: step.ref('oob'),
          inverted: step.ref('inverted'),
        }),
      ],
    });
    expect(JSON.parse(await cache.atomic(range, { bucket: 'z' }))).toEqual({
      mid: 'b',
      oob: null,
      inverted: null,
    });
  });

  test('zRemRangeByScore 闭区间；删空后键不存在', async () => {
    const cache = create();
    await seed(cache, 'z', [
      { score: 10, member: 'a' },
      { score: 20, member: 'b' },
      { score: 30, member: 'c' },
    ]);
    const trim = defineAtomicFlow({
      keys: ['bucket'],
      argv: ['min', 'max'],
      steps: (step) => [
        step.zRemRangeByScore(
          'bucket',
          step.num(step.argv('min')),
          step.num(step.argv('max')),
          'removed',
        ),
        step.zCard('bucket', 'card'),
        step.zRange('bucket', 0, 0, 'oldest'),
        step.return({
          removed: step.ref('removed'),
          card: step.ref('card'),
          oldest: step.ref('oldest'),
        }),
      ],
    });
    expect(
      JSON.parse(await cache.atomic(trim, { bucket: 'z' }, { min: 20, max: 20 })),
    ).toEqual({ removed: 1, card: 2, oldest: 'a' });
    expect(
      JSON.parse(await cache.atomic(trim, { bucket: 'z' }, { min: 0, max: 100 })),
    ).toEqual({ removed: 2, card: 0, oldest: null });
    await expect(cache.exists('z')).resolves.toBe(false);
  });

  test('zRemRangeByRank 全删与无交集', async () => {
    const cache = create();
    await seed(cache, 'z', [
      { score: 1, member: 'a' },
      { score: 2, member: 'b' },
    ]);
    const rem = defineAtomicFlow({
      keys: ['bucket'],
      argv: ['start', 'stop'],
      steps: (step) => [
        step.zRemRangeByRank(
          'bucket',
          step.num(step.argv('start')),
          step.num(step.argv('stop')),
          'removed',
        ),
        step.zCard('bucket', 'card'),
        step.return({ removed: step.ref('removed'), card: step.ref('card') }),
      ],
    });
    expect(
      JSON.parse(await cache.atomic(rem, { bucket: 'z' }, { start: 5, stop: 9 })),
    ).toEqual({ removed: 0, card: 2 });
    expect(
      JSON.parse(await cache.atomic(rem, { bucket: 'z' }, { start: 0, stop: -1 })),
    ).toEqual({ removed: 2, card: 0 });
    await expect(cache.exists('z')).resolves.toBe(false);
  });

  test('pexpire 后过期视为缺键；TTL 查询可用', async () => {
    const cache = create();
    await seed(cache, 'z', [{ score: 1, member: 'a' }]);
    const expire = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.pexpire('bucket', 50, 'ok'),
        step.pttl('bucket', 'ttl'),
        step.return({ ok: step.ref('ok'), ttl: step.ref('ttl') }),
      ],
    });
    const expired = JSON.parse(await cache.atomic(expire, { bucket: 'z' }));
    expect(expired.ok).toBe(true);
    expect(expired.ttl).toBeGreaterThan(0);
    expect(expired.ttl).toBeLessThanOrEqual(50);

    await new Promise((r) => setTimeout(r, 80));
    expect(JSON.parse(await cache.atomic(zInspect, { bucket: 'z' }))).toEqual({
      card: 0,
      oldest: null,
      newest: null,
    });
  });

  test('string / list 与 zset 互相操作抛 wrong_type', async () => {
    const cache = create();
    await cache.adapter.setValue('s', 'plain');
    await cache.adapter.leftPushValue('l', 'x');

    const zOn = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zAdd('bucket', 1, 'm', 'added'),
        step.return(step.ref('added')),
      ],
    });
    await expect(cache.atomic(zOn, { bucket: 's' })).rejects.toThrow(/类型|type/i);
    await expect(cache.atomic(zOn, { bucket: 'l' })).rejects.toThrow(/类型|type/i);

    await seed(cache, 'z', [{ score: 1, member: 'a' }]);
    await expect(cache.adapter.getValue('z')).rejects.toThrow(/类型|type/i);
    await expect(cache.adapter.leftPushValue('z', 'x')).rejects.toThrow(/类型|type/i);
    await expect(cache.adapter.increaseValue('z')).rejects.toThrow(/类型|type/i);
    await expect(cache.adapter.getAndDeleteValue('z')).rejects.toThrow(/类型|type/i);
    await expect(cache.exists('z')).resolves.toBe(true);
  });

  test('SET 可覆盖 zset 为 string；原子失败回滚 zset', async () => {
    const cache = create();
    await seed(cache, 'z', [
      { score: 1, member: 'a' },
      { score: 2, member: 'b' },
    ]);
    await expect(cache.adapter.setValue('z', 'now-string')).resolves.toBe(true);
    await expect(cache.adapter.getValue('z')).resolves.toBe('now-string');

    await seed(cache, 'keep', [{ score: 1, member: 'a' }]);
    const boom = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zAdd('bucket', 9, 'x', 'added'),
        step.get('bucket', 'v'),
        step.return(step.ref('v')),
      ],
    });
    await expect(cache.atomic(boom, { bucket: 'keep' })).rejects.toThrow(/类型|type/i);
    expect(JSON.parse(await cache.atomic(zInspect, { bucket: 'keep' }))).toEqual({
      card: 1,
      oldest: 'a',
      newest: 'a',
    });
  });

  test('非数字 score / rank argv 在流程中拒绝', async () => {
    const cache = create();
    await expect(
      cache.atomic(
        zAddOne,
        { bucket: 'z' },
        { score: 'NaN' as unknown as number, member: 'a' },
      ),
    ).rejects.toThrow(/数字|number/i);

    const rem = defineAtomicFlow({
      keys: ['bucket'],
      argv: ['start'],
      steps: (step) => [
        step.zRemRangeByRank('bucket', step.num(step.argv('start')), 0, 'removed'),
        step.return(step.ref('removed')),
      ],
    });
    await expect(cache.atomic(rem, { bucket: 'z' }, { start: 'x' })).rejects.toThrow(
      /数字|number/i,
    );
  });

  test('非整数 rank 拒绝并回滚此前 zAdd；小数 score 仍可写入', async () => {
    const cache = create();
    await seed(cache, 'z', [{ score: 1.5, member: 'a' }]);
    expect(JSON.parse(await cache.atomic(zInspect, { bucket: 'z' }))).toEqual({
      card: 1,
      oldest: 'a',
      newest: 'a',
    });

    const byRange = defineAtomicFlow({
      keys: ['bucket'],
      argv: ['rank'],
      steps: (step) => [
        step.zAdd('bucket', 2, 'b', 'added'),
        step.zRange('bucket', step.num(step.argv('rank')), 0, 'hit'),
        step.return(step.ref('hit')),
      ],
    });
    await expect(cache.atomic(byRange, { bucket: 'z' }, { rank: 1.5 })).rejects.toThrow(
      /整数|integer/i,
    );

    const byRank = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.zAdd('bucket', 3, 'c', 'added'),
        step.zRemRangeByRank('bucket', 0, 0.5, 'removed'),
        step.return(step.ref('removed')),
      ],
    });
    await expect(cache.atomic(byRank, { bucket: 'z' })).rejects.toThrow(/整数|integer/i);

    const negative = defineAtomicFlow({
      keys: ['bucket'],
      argv: ['rank'],
      steps: (step) => [
        step.zRange(
          'bucket',
          step.num(step.argv('rank')),
          step.num(step.argv('rank')),
          'hit',
        ),
        step.return(step.ref('hit')),
      ],
    });
    expect(await cache.atomic(negative, { bucket: 'z' }, { rank: '-1' })).toBe('a');
    expect(JSON.parse(await cache.atomic(zInspect, { bucket: 'z' }))).toEqual({
      card: 1,
      oldest: 'a',
      newest: 'a',
    });
  });

  test('setNx 遇到 list / zset 返回 false 且不覆盖', async () => {
    const cache = create();
    await cache.adapter.leftPushValue('list', 'a');
    await seed(cache, 'z', [{ score: 1, member: 'a' }]);
    const flow = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [
        step.setNx('bucket', 'nope', undefined, 'ok'),
        step.return(step.ref('ok')),
      ],
    });
    expect(await cache.atomic(flow, { bucket: 'list' })).toBe('false');
    expect(await cache.atomic(flow, { bucket: 'z' })).toBe('false');
    await expect(cache.adapter.rightPopValue('list')).resolves.toBe('a');
    expect(JSON.parse(await cache.atomic(zInspect, { bucket: 'z' }))).toEqual({
      card: 1,
      oldest: 'a',
      newest: 'a',
    });
  });

  test('同分成员按 UTF-8 字节序', async () => {
    const cache = create();
    const bmp = '\uFFFF';
    const supplementary = '\u{10000}';
    await seed(cache, 'z', [
      { score: 1, member: supplementary },
      { score: 1, member: bmp },
    ]);
    expect(JSON.parse(await cache.atomic(zInspect, { bucket: 'z' }))).toEqual({
      card: 2,
      oldest: bmp,
      newest: supplementary,
    });
  });
});

describe('file zset 存储损坏', () => {
  test('脏 JSON 读写抛 wrong_type', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'aomex-zset-dirty-'));
    tempDirs.push(dir);
    const adapter = new CacheFileAdapter({ filename: join(dir, 'c.sqlite') });
    adapter['write']('z', 'not-json', 'zset');
    const cache = new Caching(adapter);
    const flow = defineAtomicFlow({
      keys: ['bucket'],
      steps: (step) => [step.zCard('bucket', 'card'), step.return(step.ref('card'))],
    });
    await expect(cache.atomic(flow, { bucket: 'z' })).rejects.toThrow(/类型|type/i);
  });
});
