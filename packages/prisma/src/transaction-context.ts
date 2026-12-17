import { AsyncLocalStorage } from 'node:async_hooks';
import { i18n } from './i18n';
import {
  isClientObject,
  isPromiseLike,
  isProxyable,
  isTransactionMethod,
  type TransactionMethod,
} from './utils';

const TRANSACTION_KEY = '$transaction';

type PathStep = {
  owner: object;
  value: unknown;
};

/**
 * `$transaction` 的形态。名为 `transaction` 的模型仍是普通成员，不会被当成事务入口。
 */
type PromiseMethod = (...args: never[]) => Promise<unknown>;

/**
 * 包装数据库客户端：交互式事务的回调里，再通过这个代理访问模型、查询方法时，
 * 会自动使用当前事务客户端，不必把 `tx` 逐层传下去。
 *
 * 回调拿到的是钉在这次事务客户端上的代理。它的 `$transaction` 会进入嵌套事务，
 * 事务结束后再通过这个代理访问，仍落在这次事务客户端上。
 * 嵌套回调交给当前事务客户端自己的事务方法（Prisma 7.5 起的 savepoint），
 * 并把内层客户端放进异步上下文。事务客户端没有事务方法时直接失败。
 * 内层失败被外层捕获后，后续查询仍使用外层事务客户端。
 * 已打开的事务里拒绝数组形式，请改用回调。
 *
 * 事务进行中，只有根客户端才有的方法会直接失败，不会悄悄跑到事务外。
 * 每个客户端各自一份上下文；重复包装返回同一个代理。
 * `$extends` 的返回值会单独包装，不加入调用方这次事务。
 *
 * 事务里登记、但在事务结束后才执行的任务，仍会看到当时的事务客户端。
 */
export function withPrismaTransactionContext<T extends { $transaction: PromiseMethod }>(
  client: T,
): T;
export function withPrismaTransactionContext<T extends object>(client: T): T {
  return TransactionalPrisma.wrap(client);
}

class TransactionalPrisma {
  private static readonly wrapped = new WeakMap<object, object>();

  private readonly als = new AsyncLocalStorage<object>();
  private readonly runTransaction = (
    input: unknown,
    options?: unknown,
  ): Promise<unknown> => {
    return this.dispatchTransaction(input, options);
  };
  private readonly extendClient = (...args: unknown[]): object => {
    return this.applyExtends(args);
  };
  private readonly root: object;
  private readonly proxy: object;

  private constructor(root: object) {
    this.root = root;
    const proxy = this.createProxy([], root);
    this.proxy = proxy;
    TransactionalPrisma.wrapped.set(root, proxy);
    TransactionalPrisma.wrapped.set(proxy, proxy);
  }

  static wrap<T extends object>(client: T): T {
    const cached = TransactionalPrisma.wrapped.get(client);
    if (cached) return cached as T;
    if (!TransactionalPrisma.hasTransaction(client)) {
      throw new Error(i18n.t('missing_transaction'));
    }
    return new TransactionalPrisma(client).proxy as T;
  }

  private static hasTransaction(client: object): boolean {
    return typeof Reflect.get(client, TRANSACTION_KEY) === 'function';
  }

  private static readPath(
    client: object,
    path: readonly PropertyKey[],
  ): PathStep | undefined {
    let owner: object = client;
    let cursor: unknown = client;
    for (const key of path) {
      if (!isClientObject(cursor) || !(key in cursor)) return undefined;
      owner = cursor;
      cursor = Reflect.get(cursor, key);
    }
    return { owner, value: cursor };
  }

  private static formatPath(path: readonly PropertyKey[]): string {
    // 代理 get 收到的键只有 string 和 symbol。
    return path
      .map((part) =>
        typeof part === 'string'
          ? part
          : TransactionalPrisma.formatSymbol(part as symbol),
      )
      .join('.');
  }

  private static formatSymbol(part: symbol): string {
    return part.description ? `[${part.description}]` : '[symbol]';
  }

  private createProxy(path: readonly PropertyKey[], target: object): object {
    const children = new Map<PropertyKey, unknown>();
    return new Proxy(target, {
      get: (_target, prop) => {
        if (children.has(prop)) return children.get(prop);
        const value = this.resolve(path, prop);
        if (this.cacheable(path, prop, value)) children.set(prop, value);
        return value;
      },
      has: (_target, prop) => this.hasProp(path, prop),
      set: () => false,
      deleteProperty: () => false,
    });
  }

  /**
   * 只缓存根客户端上同样形态的函数和对象，让 `user` 这类成员保持稳定身份。
   * 仅在某次事务里出现的成员不缓存，避免提交后还能读到，或下一笔事务拿到上一笔的对象。
   */
  private cacheable(
    parent: readonly PropertyKey[],
    prop: PropertyKey,
    value: unknown,
  ): boolean {
    if (typeof value !== 'function' && !isProxyable(value)) return false;
    const found = TransactionalPrisma.readPath(this.root, [...parent, prop]);
    if (!found) return false;
    if (typeof value === 'function') return typeof found.value === 'function';
    return isProxyable(found.value);
  }

  private hasProp(parent: readonly PropertyKey[], prop: PropertyKey): boolean {
    const path = [...parent, prop];
    if (path.length === 1 && prop === TRANSACTION_KEY) return true;
    if (path.length === 1 && prop === '$extends' && this.hasRootFunction('$extends'))
      return true;
    if (TransactionalPrisma.readPath(this.activeClient(), path)) return true;
    return !!this.als.getStore() && !!TransactionalPrisma.readPath(this.root, path);
  }

  private resolve(parent: readonly PropertyKey[], prop: PropertyKey): unknown {
    const path = [...parent, prop];
    if (path.length === 1 && prop === TRANSACTION_KEY) return this.runTransaction;
    if (path.length === 1 && prop === '$extends' && this.hasRootFunction('$extends')) {
      return this.extendClient;
    }

    const active = this.activeClient();
    const found = TransactionalPrisma.readPath(active, path);
    if (found) return this.materialize(path, found.value);
    if (active !== this.root) {
      const rootFound = TransactionalPrisma.readPath(this.root, path);
      if (rootFound) return this.materializeRootOnly(path, rootFound.value);
    }
    return undefined;
  }

  private materialize(path: readonly PropertyKey[], value: unknown): unknown {
    if (typeof value === 'function') return this.caller(path);
    if (isPromiseLike(value)) return value;
    if (isProxyable(value)) {
      return this.createProxy(path, this.childTarget(path, value));
    }
    return value;
  }

  private materializeRootOnly(path: readonly PropertyKey[], value: unknown): unknown {
    if (typeof value === 'function') return this.caller(path);
    if (isPromiseLike(value)) {
      throw new Error(
        i18n.t('root_only_inside_transaction', {
          method: TransactionalPrisma.formatPath(path),
        }),
      );
    }
    if (isProxyable(value)) return this.createProxy(path, value);
    return value;
  }

  private childTarget(path: readonly PropertyKey[], fallback: object): object {
    const rootFound = TransactionalPrisma.readPath(this.root, path);
    if (rootFound && isProxyable(rootFound.value)) return rootFound.value;
    return fallback;
  }

  private caller(path: readonly PropertyKey[]): (...args: unknown[]) => unknown {
    return (...args: unknown[]) => this.callPath(path, args);
  }

  /**
   * 调用点才解析当前客户端。事务里如果这条路径只有根客户端有，直接失败，
   * 避免查询落到事务外的连接上提交。
   */
  private callPath(path: readonly PropertyKey[], args: readonly unknown[]): unknown {
    const active = this.activeClient();
    const found = TransactionalPrisma.readPath(active, path);
    if (found && typeof found.value === 'function') {
      return Reflect.apply(found.value, found.owner, [...args]);
    }
    if (active !== this.root) {
      const rootFound = TransactionalPrisma.readPath(this.root, path);
      if (rootFound && typeof rootFound.value === 'function') {
        throw new Error(
          i18n.t('root_only_inside_transaction', {
            method: TransactionalPrisma.formatPath(path),
          }),
        );
      }
    }
    throw new Error(
      i18n.t('missing_member', { method: TransactionalPrisma.formatPath(path) }),
    );
  }

  private activeClient(): object {
    return this.als.getStore() ?? this.root;
  }

  private hasRootFunction(key: PropertyKey): boolean {
    const found = TransactionalPrisma.readPath(this.root, [key]);
    return !!found && typeof found.value === 'function';
  }

  private readMethod(host: object): TransactionMethod | undefined {
    const found = TransactionalPrisma.readPath(host, [TRANSACTION_KEY]);
    if (!found || !isTransactionMethod(found.value)) return undefined;
    return found.value;
  }

  private dispatchTransaction(input: unknown, options: unknown): Promise<unknown> {
    const current = this.als.getStore();
    if (current) return this.dispatchNested(current, input, options);

    const method = this.readMethod(this.root);
    if (!method) return Promise.reject(new Error(i18n.t('missing_transaction')));
    if (typeof input === 'function') {
      const callback = (tx: object): unknown => Reflect.apply(input, undefined, [tx]);
      return this.invoke(this.root, method, callback, options);
    }
    return this.callMethod(method, this.root, input, options);
  }

  private dispatchNested(
    current: object,
    input: unknown,
    options: unknown,
  ): Promise<unknown> {
    const nested = this.readMethod(current);
    if (!nested) {
      return Promise.reject(new Error(i18n.t('nested_transaction_unsupported')));
    }
    if (typeof input === 'function') {
      const callback = (tx: object): unknown => Reflect.apply(input, undefined, [tx]);
      return this.invoke(current, nested, callback, options);
    }
    if (Array.isArray(input)) {
      return Promise.reject(new Error(i18n.t('nested_transaction_array')));
    }
    return Promise.reject(new Error(i18n.t('invalid_transaction_input')));
  }

  /**
   * 只用 `AsyncLocalStorage.run`，不用 `enterWith`。
   * `await $transaction(...)` 返回后，外层代码不再处于这次事务里。
   * 回调里登记、事务结束后才执行的任务仍继承这次事务客户端，避免写到事务外。
   */
  private invoke(
    host: object,
    method: TransactionMethod,
    fn: (tx: object) => unknown,
    options: unknown,
  ): Promise<unknown> {
    const callback = (tx: unknown): unknown => {
      if (!isClientObject(tx)) {
        throw new Error(i18n.t('invalid_transaction_client'));
      }
      return this.als.run(tx, () => fn(this.createBoundProxy(tx, [], tx)));
    };
    return this.callMethod(method, host, callback, options);
  }

  private createBoundProxy(
    client: object,
    path: readonly PropertyKey[],
    target: object,
  ): object {
    const children = new Map<PropertyKey, unknown>();
    return new Proxy(target, {
      get: (_target, prop) => {
        if (children.has(prop)) return children.get(prop);
        const next = [...path, prop];
        if (next.length === 1 && prop === TRANSACTION_KEY && this.readMethod(client)) {
          const run = (input: unknown, options?: unknown): Promise<unknown> => {
            return this.dispatchNested(client, input, options);
          };
          children.set(prop, run);
          return run;
        }
        const value = this.resolveBound(client, next);
        if (typeof value === 'function' || isProxyable(value)) {
          children.set(prop, value);
        }
        return value;
      },
      has: (_target, prop) => {
        const next = [...path, prop];
        if (next.length === 1 && prop === TRANSACTION_KEY)
          return !!this.readMethod(client);
        return !!TransactionalPrisma.readPath(client, next);
      },
      set: (_target, prop, value) => this.writeBound(client, path, prop, value),
      deleteProperty: (_target, prop) => this.deleteBound(client, path, prop),
    });
  }

  private resolveBound(client: object, path: readonly PropertyKey[]): unknown {
    const found = TransactionalPrisma.readPath(client, path);
    if (!found) return undefined;
    if (typeof found.value === 'function') return this.boundCaller(client, path);
    if (isPromiseLike(found.value)) return found.value;
    if (isProxyable(found.value)) {
      return this.createBoundProxy(client, path, found.value);
    }
    return found.value;
  }

  private boundCaller(
    client: object,
    path: readonly PropertyKey[],
  ): (...args: unknown[]) => unknown {
    return (...args: unknown[]) => {
      const found = TransactionalPrisma.readPath(client, path);
      if (!found || typeof found.value !== 'function') {
        throw new Error(
          i18n.t('missing_member', { method: TransactionalPrisma.formatPath(path) }),
        );
      }
      return Reflect.apply(found.value, found.owner, [...args]);
    };
  }

  private writeBound(
    client: object,
    path: readonly PropertyKey[],
    prop: PropertyKey,
    value: unknown,
  ): boolean {
    const owner = this.boundOwner(client, path);
    if (!owner) return false;
    return Reflect.set(owner, prop, value);
  }

  private deleteBound(
    client: object,
    path: readonly PropertyKey[],
    prop: PropertyKey,
  ): boolean {
    const owner = this.boundOwner(client, path);
    if (!owner) return false;
    return Reflect.deleteProperty(owner, prop);
  }

  private boundOwner(client: object, path: readonly PropertyKey[]): object | undefined {
    if (path.length === 0) return client;
    const found = TransactionalPrisma.readPath(client, path);
    if (!found || !isClientObject(found.value)) return undefined;
    return found.value;
  }

  private callMethod(
    method: TransactionMethod,
    host: object,
    input: unknown,
    options: unknown,
  ): Promise<unknown> {
    try {
      const result =
        options === undefined
          ? method.call(host, input)
          : method.call(host, input, options);
      return Promise.resolve(result);
    } catch (error) {
      return Promise.reject(error);
    }
  }

  private applyExtends(args: readonly unknown[]): object {
    const found = TransactionalPrisma.readPath(this.root, ['$extends']);
    if (!found || typeof found.value !== 'function') {
      throw new Error(i18n.t('missing_member', { method: '$extends' }));
    }
    const extended: unknown = Reflect.apply(found.value, found.owner, [...args]);
    if (typeof extended !== 'object' || extended === null || Array.isArray(extended)) {
      throw new Error(i18n.t('invalid_extends_result'));
    }
    return TransactionalPrisma.wrap(extended);
  }
}
