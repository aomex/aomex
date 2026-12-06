import type { DurationInput } from './duration';
import { sleep } from './sleep';

/**
 * 与多个 `promise` 竞速；超时则 reject。
 * 超时侧复用 `sleep`（`ref: false`，不拖住进程退出）；任一方先完成后 abort 取消等待。
 * 注意：这是软超时，不会取消用户传入的 promise 本身。
 *
 * @param promises 要竞速的 Promise 列表
 * @param timeout 超时时长（毫秒数或可读字符串）
 * @param timeoutMessage 超时后抛出的错误文案
 */
export function raceWithTimeout<T extends readonly PromiseLike<unknown>[] | []>(
  promises: T,
  timeout: DurationInput,
  timeoutMessage: string,
): Promise<Awaited<T[number]>> {
  const ac = new AbortController();
  const timeoutPromise = sleep(timeout, { signal: ac.signal, ref: false }).then(() => {
    throw new Error(timeoutMessage);
  });
  // 只同化一次：再对原 thenable 调 Promise.resolve / race 会二次触发 then
  const pending = promises.map(
    (promise) => Promise.resolve(promise) as Promise<Awaited<T[number]>>,
  );
  // race 已订阅 pending 与 timeoutPromise，任一方迟到的 reject（含 abort）都算已处理
  return Promise.race([...pending, timeoutPromise]).finally(() => ac.abort());
}
