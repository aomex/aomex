import { loadCtor } from './resolve-ctor';
import type { Service } from './service';
import type {
  CombinedServices,
  CombinedServicesOf,
  EnsureServiceLoaders,
  ServiceLoader,
} from './types';
import { i18n } from './i18n';

export type {
  CombinedServices,
  CombinedServicesOf,
  EnsureServiceLoaders,
  PromisifiedService,
  ServiceLoader,
} from './types';

export interface ServiceRegistry {
  loaders: Record<string, ServiceLoader>;
  instances: Map<string, Service>;
  pending: Map<string, Promise<Service>>;
  /** 关停开始后置位；阻止新实例，避免漏 onDestroy */
  destroying: boolean;
}

/**
 * 尚未销毁的袋。强引用：关停前必须找得到；`internalDestroyServices` 完成后删除。
 */
export const serviceRegistries = new Map<CombinedServices, ServiceRegistry>();

const ensureInstance = async (
  key: string,
  registry: ServiceRegistry,
): Promise<Service> => {
  if (registry.destroying) {
    throw new Error(i18n.t('services_destroying', { key }));
  }

  const existing = registry.instances.get(key);
  if (existing) return existing;

  const pending = registry.pending.get(key);
  if (pending) return pending;

  // 与 destroyRegistry 同步置位之间不能有 await；二次检查堵住 TOCTOU
  if (registry.destroying) {
    throw new Error(i18n.t('services_destroying', { key }));
  }

  const task = (async () => {
    const Ctor = await loadCtor(registry.loaders[key]!, key);
    const instance = new Ctor();
    // 先登记再 onInit，避免钩子内互调同 key 死锁
    registry.instances.set(key, instance);
    try {
      await instance['onInit']();
    } catch (e) {
      registry.instances.delete(key);
      throw e;
    }
    return instance;
  })();

  registry.pending.set(key, task);
  try {
    return await task;
  } finally {
    registry.pending.delete(key);
  }
};

const createServiceProxy = (key: string, registry: ServiceRegistry): object => {
  return new Proxy(
    {},
    {
      get(_target, prop) {
        // Symbol 键（如 iterator / toStringTag）不当作服务方法，避免被包成 async 函数
        if (typeof prop === 'symbol') {
          return undefined;
        }
        // 避免被当成 Thenable
        if (prop === 'then') {
          return undefined;
        }

        return async (...args: unknown[]) => {
          const instance = await ensureInstance(key, registry);
          // 非方法：类型已剔除字段；运行时由 Reflect.apply 自然抛错即可
          return Reflect.apply(Reflect.get(instance, prop, instance), instance, args);
        };
      },
      set() {
        return false;
      },
      deleteProperty() {
        return false;
      },
      defineProperty() {
        return false;
      },
    },
  );
};

export type CombineServicesOptions<T> = {
  /**
   * 在 `combineServices` 返回前预先完成 `onInit` 的服务 key（如 cache）。
   * 未列出的服务仍保持首次方法调用时懒加载。
   */
  eager?: NoInfer<keyof T & string>[];
};

/**
 * 组合服务并返回懒加载代理。
 *
 * - loader 一律为异步工厂：`() => import('./xxx.service.js')`（不允许直接传 Class）
 * - 工厂返回值解析：整体是 Class → `default` → 恰好一个 Service 导出
 * - 对外仅方法，且一律返回 Promise；类内部 `this.xxx()` 仍为真实同步/异步语义
 * - `options.eager`：启动时预先 `onInit` 指定服务（基础设施如 cache）
 * - 生命周期：创建时自登记；由 `WebApp` / `ConsoleApp` 关停时无参调用 `internalDestroyServices`，勿手调
 *
 * @example
 * ```ts
 * export const services = await combineServices(
 *   {
 *     cache: () => import('./cache.service.js'),
 *     article: () => import('./article.service.js'),
 *   },
 *   { eager: ['cache'] },
 * );
 * ```
 */
export const combineServices = async <T extends EnsureServiceLoaders<T>>(
  loaders: T,
  options?: CombineServicesOptions<T>,
): Promise<CombinedServicesOf<T>> => {
  const services: CombinedServices = {};
  const registry: ServiceRegistry = {
    loaders: { ...loaders },
    instances: new Map(),
    pending: new Map(),
    destroying: false,
  };

  for (const key of Object.keys(loaders)) {
    services[key] = createServiceProxy(key, registry);
  }

  Object.freeze(services);
  serviceRegistries.set(services, registry);

  for (const key of options?.eager ?? []) {
    await ensureInstance(key, registry);
  }

  return services as CombinedServicesOf<T>;
};
