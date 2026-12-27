import { expectType, type TypeEqual } from 'ts-expect';
import { registerLifecycle, type LifecycleHooks } from '../src';

expectType<
  TypeEqual<
    {
      onInit: () => unknown;
      onDestroy: () => unknown;
    },
    LifecycleHooks
  >
>(true);

expectType<TypeEqual<unknown, ReturnType<LifecycleHooks['onInit']>>>(true);
expectType<TypeEqual<unknown, ReturnType<LifecycleHooks['onDestroy']>>>(true);

const ready = registerLifecycle({
  onInit: () => {},
  onDestroy: () => {},
});
expectType<TypeEqual<Promise<void>, typeof ready>>(true);

await registerLifecycle({
  onInit: async () => {},
  onDestroy: async () => {},
});

await registerLifecycle({
  onInit: () => 1,
  onDestroy: () => 2,
});

await registerLifecycle({
  onInit: () => 'ready',
  onDestroy: () => 'done',
});

await registerLifecycle({
  onInit: () => true,
  onDestroy: () => false,
});

await registerLifecycle({
  onInit: () => 1n,
  onDestroy: () => 2n,
});

await registerLifecycle({
  onInit: () => Symbol('init'),
  onDestroy: () => Symbol('destroy'),
});

await registerLifecycle({
  onInit: () => ({ client: true }),
  onDestroy: () => ({ closed: true }),
});

await registerLifecycle({
  onInit: () => [1, 2],
  onDestroy: () => ['ok'],
});

await registerLifecycle({
  onInit: () => null,
  onDestroy: () => null,
});

await registerLifecycle({
  onInit: () => undefined,
  onDestroy: () => undefined,
});

await registerLifecycle({
  onInit: () => Promise.resolve({ client: true }),
  onDestroy: () => Promise.resolve(1),
});

await registerLifecycle({
  onInit: async () => 'ready',
  onDestroy: async () => ({ closed: true }),
});

await registerLifecycle({
  onInit: () => Promise.resolve(null),
  onDestroy: async () => undefined,
});

declare const initThenable: PromiseLike<{ ok: true }>;
declare const destroyThenable: PromiseLike<number>;
await registerLifecycle({
  onInit: () => initThenable,
  onDestroy: () => destroyThenable,
});

// @ts-expect-error 空对象缺少必填钩子
await registerLifecycle({});

// @ts-expect-error 缺少 onDestroy
await registerLifecycle({ onInit: () => {} });

// @ts-expect-error 缺少 onInit
await registerLifecycle({ onDestroy: () => {} });

// @ts-expect-error 禁止多余字段
await registerLifecycle({ onInit: () => {}, onDestroy: () => {}, extra: 1 });

// @ts-expect-error onInit 不可为非函数
await registerLifecycle({ onInit: 1, onDestroy: () => {} });

// @ts-expect-error onDestroy 不可为非函数
await registerLifecycle({ onInit: () => {}, onDestroy: 'x' });

// @ts-expect-error 不可直接传 null
await registerLifecycle(null);
