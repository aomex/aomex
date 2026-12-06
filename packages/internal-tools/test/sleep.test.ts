import timers from 'node:timers/promises';
import { expect, test, vitest } from 'vitest';
import { sleep } from '../src';

test('异步等待', () => {
  expect(sleep(1)).toBeInstanceOf(Promise);
  expect(sleep(0)).toBeInstanceOf(Promise);
});

test('延迟效果', async () => {
  let value = 0;
  (async () => {
    await sleep(2000);
    value = 1;
  })();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  expect(value).toBe(0);
  await new Promise((resolve) => setTimeout(resolve, 700));
  expect(value).toBe(1);
});

test('传入 0 则立即执行', () => {
  const spy = vitest.spyOn(globalThis, 'setTimeout');
  sleep(0);
  expect(spy).toHaveBeenCalledTimes(0);
  spy.mockRestore();
});

test('支持可读时长字符串', async () => {
  await expect(sleep('20ms')).resolves.toBeUndefined();
});

test('非法 duration 会 reject', async () => {
  await expect(sleep(-10)).rejects.toThrow(RangeError);
  await expect(sleep('abc' as `${number}ms`)).rejects.toThrow(TypeError);
});

test('signal abort 时抛 AbortError', async () => {
  const ac = new AbortController();
  const pending = sleep(10_000, { signal: ac.signal });
  ac.abort();
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
});

test('已 abort 的 signal：正数时长立即失败', async () => {
  const ac = new AbortController();
  ac.abort();
  await expect(sleep(100, { signal: ac.signal })).rejects.toMatchObject({
    name: 'AbortError',
  });
});

test('已 abort 的 signal：时长为 0 也立即失败', async () => {
  const ac = new AbortController();
  ac.abort();
  await expect(sleep(0, { signal: ac.signal })).rejects.toMatchObject({
    name: 'AbortError',
  });
});

test('分段等待中途 abort 会停止', async () => {
  const ac = new AbortController();
  const pending = sleep(2_147_483_647 + 1_000, { signal: ac.signal });
  setTimeout(() => ac.abort(), 20);
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
});

test('未 abort 的 signal 可正常睡完', async () => {
  const ac = new AbortController();
  await expect(sleep(30, { signal: ac.signal })).resolves.toBeUndefined();
});

test('超长时长分段等待直至完成', async () => {
  const spy = vitest.spyOn(timers, 'setTimeout').mockResolvedValue(undefined as never);
  await sleep(2_147_483_647 + 100);
  expect(spy).toHaveBeenCalledTimes(2);
  expect(spy.mock.calls[0]?.[0]).toBe(2_147_483_647);
  expect(spy.mock.calls[1]?.[0]).toBe(100);
  spy.mockRestore();
});
