import type { CombinedServices } from './types';
import { serviceRegistries, type ServiceRegistry } from './combine-services';
import { internalDestroyLifecycles } from './lifecycle';

const destroying = new WeakMap<CombinedServices, Promise<void>>();

/**
 * 销毁已登记的 `combineServices` 袋中已加载实例，并执行 `registerLifecycle` 的 `onDestroy`（随后移除登记）。幂等。
 *
 * 业务代码不要调用：由 `WebApp` / `ConsoleApp` 在关停时调用。
 *
 * 触发时机：
 * - `WebApp`：`SIGINT` / `SIGTERM` → `onShutdown` 与 `server.close()` 并行结束后再销毁（随后触发 `exit`，不自动 `process.exit`）；手动关掉最后一个 Server 时也会销毁
 * - `ConsoleApp`：`exit()`；以及进程 `beforeExit` / `SIGINT` / `SIGTERM`（随后写 `exitCode` / 触发 `exit`，不自动 `process.exit`）
 */
export const internalDestroyServices = async (): Promise<void> => {
  const bags = [...serviceRegistries.keys()];
  await Promise.all([...bags.map((bag) => destroyBag(bag)), internalDestroyLifecycles()]);
};

const destroyBag = (bag: CombinedServices): Promise<void> => {
  const pending = destroying.get(bag);
  if (pending) return pending;

  const registry = serviceRegistries.get(bag);
  const task = destroyRegistry(registry).finally(() => {
    serviceRegistries.delete(bag);
    destroying.delete(bag);
  });
  destroying.set(bag, task);
  return task;
};

const destroyRegistry = async (registry: ServiceRegistry | undefined): Promise<void> => {
  if (!registry) return;
  // 同步置位：此后 ensureInstance 不得再开新加载，堵住 pending 等待与 onDestroy 之间的窗口
  registry.destroying = true;
  try {
    await Promise.allSettled([...registry.pending.values()]);
    await Promise.all(
      [...registry.instances.values()].map((service) => service['onDestroy']()),
    );
  } finally {
    registry.instances.clear();
    registry.pending.clear();
  }
};
