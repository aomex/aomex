import timers from 'node:timers/promises';
import { expect, test, vitest } from 'vitest';
import { raceWithTimeout, sleep } from '../src';

test('promise 先完成则返回其结果', async () => {
  await expect(raceWithTimeout([Promise.resolve(42)], 1000, 'timeout')).resolves.toBe(42);
});

test('多个 promise 取最先完成的', async () => {
  await expect(
    raceWithTimeout(
      [sleep(50).then(() => 'slow'), Promise.resolve('fast')],
      1000,
      'timeout',
    ),
  ).resolves.toBe('fast');
});

test('保留泛型推断出的值类型', async () => {
  const value = await raceWithTimeout([Promise.resolve('ok')], 1000, 'timeout');
  expect(value).toBe('ok');
});

test('promise 先拒绝则透传错误', async () => {
  const err = new Error('boom');
  await expect(raceWithTimeout([Promise.reject(err)], 1000, 'timeout')).rejects.toBe(err);
});

test('超时则按 timeoutMessage reject', async () => {
  await expect(
    raceWithTimeout([sleep(200).then(() => 'late')], 20, 'timed out'),
  ).rejects.toThrow('timed out');
});

test('timeout 支持可读时长字符串', async () => {
  await expect(
    raceWithTimeout([sleep(200).then(() => 'late')], '20ms', 'timed out'),
  ).rejects.toThrow('timed out');
});

test('非法 timeout 会 reject', async () => {
  await expect(raceWithTimeout([new Promise(() => {})], -1, 'timeout')).rejects.toThrow(
    RangeError,
  );
});

test('超时错误是 Error 实例', async () => {
  await expect(
    raceWithTimeout([sleep(200).then(() => 1)], 10, 'deadline'),
  ).rejects.toBeInstanceOf(Error);
});

test('接受 thenable', async () => {
  const thenable: PromiseLike<number> = {
    then(onfulfilled) {
      return Promise.resolve(7).then(onfulfilled);
    },
  };
  await expect(raceWithTimeout([thenable], 1000, 'timeout')).resolves.toBe(7);
});

test('thenable 只会被同化一次', async () => {
  let calls = 0;
  const thenable: PromiseLike<string> = {
    then(onfulfilled) {
      calls += 1;
      if (calls > 1) return undefined as never;
      queueMicrotask(() => onfulfilled?.('once'));
      return undefined as never;
    },
  };
  await expect(raceWithTimeout([thenable], 50, 'timeout')).resolves.toBe('once');
  expect(calls).toBe(1);
});

test('空数组仅与超时竞速', async () => {
  await expect(raceWithTimeout([], 10, 'empty timeout')).rejects.toThrow('empty timeout');
});

test('超时等待透传 ref: false', async () => {
  const spy = vitest.spyOn(timers, 'setTimeout').mockResolvedValue(undefined as never);
  await raceWithTimeout([Promise.resolve(1)], 1000, 'timeout');
  expect(spy).toHaveBeenCalledWith(
    1000,
    undefined,
    expect.objectContaining({ ref: false, signal: expect.any(AbortSignal) }),
  );
  spy.mockRestore();
});

test('超时侧非 AbortError 会透传', async () => {
  const boom = new Error('timer failed');
  const spy = vitest.spyOn(timers, 'setTimeout').mockRejectedValueOnce(boom as never);
  await expect(raceWithTimeout([new Promise(() => {})], 100, 'timeout')).rejects.toBe(
    boom,
  );
  spy.mockRestore();
});

test('用户结果与超时几乎同时完成时不会留下未处理 rejection', async () => {
  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => {
    unhandled.push(reason);
  };
  process.on('unhandledRejection', onUnhandled);

  await raceWithTimeout([sleep(15).then(() => 'user')], 15, 'timeout').catch(() => {});
  await sleep(40);

  process.off('unhandledRejection', onUnhandled);
  expect(unhandled).toEqual([]);
});

test('promise 先完成时超时侧 abort 不会变成未处理 rejection', async () => {
  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => {
    unhandled.push(reason);
  };
  process.on('unhandledRejection', onUnhandled);

  await raceWithTimeout([Promise.resolve('done')], 50, 'timeout');
  await sleep(80);

  process.off('unhandledRejection', onUnhandled);
  expect(unhandled).toEqual([]);
});

test('超时先胜出后，原 promise 再 reject 不会变成未处理 rejection', async () => {
  const unhandled: unknown[] = [];
  const onUnhandled = (reason: unknown) => {
    unhandled.push(reason);
  };
  process.on('unhandledRejection', onUnhandled);

  let rejectLater!: (err: Error) => void;
  const late = new Promise<never>((_, reject) => {
    rejectLater = reject;
  });

  await expect(raceWithTimeout([late], 10, 'timeout')).rejects.toThrow('timeout');
  rejectLater(new Error('late reject'));
  await sleep(20);

  process.off('unhandledRejection', onUnhandled);
  expect(unhandled).toEqual([]);
});
