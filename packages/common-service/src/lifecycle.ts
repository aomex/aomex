export type LifecycleHooks = {
  /** 登记时立即执行；失败则不会进入销毁队列。返回值会被忽略，可为任意值或 Promise */
  onInit: () => unknown;
  /** 在 `internalDestroyServices` 时与服务一并执行，执行后移除登记。返回值会被忽略，可为任意值或 Promise */
  onDestroy: () => unknown;
};

type LifecycleEntry = Pick<LifecycleHooks, 'onDestroy'>;

const entries = new Set<LifecycleEntry>();

let destroying: Promise<void> | null = null;

/**
 * 注册进程级生命周期钩子（不进入 `services` 袋）。
 *
 * - `onInit`：立即执行；返回值忽略。若返回 Promise / thenable，会等其兑现
 * - `onDestroy`：由 `WebApp` / `ConsoleApp` 关停时经无参 `internalDestroyServices` 触发，并移除登记（`ConsoleApp` 含显式 `exit()`）。返回值忽略；若返回 Promise / thenable，会等其兑现
 *
 * 库内自建资源（如 Redis store）应在构造时自动调用；业务侧 Prisma 等也可直接登记。
 *
 * 懒连接请用 `ready ??= registerLifecycle(…).catch(…)`：`onInit` 失败时清空 `ready`，
 * 以便下次 `ensureReady` 再试。本函数**不会**自动重试。
 *
 * @returns `onInit` 完成的 Promise；`onInit` 失败则拒绝且不登记 `onDestroy`
 *
 * @example
 * ```ts
 * this.ready ??= registerLifecycle({
 *   onInit: () => this.connect(),
 *   onDestroy: () => this.disconnect(),
 * }).catch((err) => {
 *   this.ready = undefined;
 *   throw err;
 * });
 * ```
 */
export const registerLifecycle = (hooks: LifecycleHooks): Promise<void> => {
  return Promise.resolve(hooks.onInit()).then(() => {
    entries.add({ onDestroy: hooks.onDestroy });
  });
};

/**
 * 执行并清空已登记的生命周期 `onDestroy`。幂等并发；由 `internalDestroyServices` 调用。
 */
export const internalDestroyLifecycles = async (): Promise<void> => {
  if (destroying) return destroying;

  destroying = (async () => {
    const snapshot = [...entries];
    entries.clear();
    await Promise.all(snapshot.map((entry) => entry.onDestroy()));
  })().finally(() => {
    destroying = null;
  });

  return destroying;
};
