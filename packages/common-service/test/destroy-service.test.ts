import { expect, test } from 'vitest';
import sleep from 'sleep-promise';
import { Service, combineServices, internalDestroyServices } from '../src';

test('internalDestroyServices：无登记袋时仍可调用', async () => {
  await expect(internalDestroyServices()).resolves.toBeUndefined();
});

test('internalDestroyServices 触发已加载实例的 onDestroy', async () => {
  let destroyed = 0;
  class A extends Service {
    ping() {
      return 'a';
    }
    protected override async onDestroy() {
      destroyed += 1;
    }
  }
  class B extends Service {
    ping() {
      return 'b';
    }
    protected override async onDestroy() {
      destroyed += 1;
    }
  }

  const services = await combineServices({
    a: async () => A,
    b: async () => B,
  });
  await services.a.ping();
  await internalDestroyServices();
  expect(destroyed).toBe(1);
  await internalDestroyServices(); // 幂等
  expect(destroyed).toBe(1);
});

test('internalDestroyServices 支持多组', async () => {
  let destroyed = 0;
  class A extends Service {
    ping() {
      return 1;
    }
    protected override async onDestroy() {
      destroyed += 1;
    }
  }
  class B extends Service {
    ping() {
      return 2;
    }
    protected override async onDestroy() {
      destroyed += 1;
    }
  }

  const s1 = await combineServices({ a: async () => A });
  const s2 = await combineServices({ b: async () => B });
  await s1.a.ping();
  await s2.b.ping();
  await internalDestroyServices();
  expect(destroyed).toBe(2);
});

test('关停等待中的 onInit 失败时仍结束，且不调用 onDestroy', async () => {
  let destroyed = 0;
  let release!: (err: Error) => void;
  const gate = new Promise<void>((_resolve, reject) => {
    release = reject;
  });
  class Slow extends Service {
    ping() {
      return 1;
    }
    protected override async onInit() {
      await gate;
    }
    protected override async onDestroy() {
      destroyed += 1;
    }
  }

  const services = await combineServices({ s: async () => Slow });
  const loading = services.s.ping();
  const stopping = internalDestroyServices();
  release(new Error('init-fail'));
  await expect(loading).rejects.toThrow('init-fail');
  await expect(stopping).resolves.toBeUndefined();
  expect(destroyed).toBe(0);
});

test('关停会等进行中的 onInit，再销毁该实例', async () => {
  let destroyed = 0;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  class Slow extends Service {
    ping() {
      return 1;
    }
    protected override async onInit() {
      await gate;
    }
    protected override async onDestroy() {
      destroyed += 1;
    }
  }

  const services = await combineServices({ s: async () => Slow });
  const loading = services.s.ping();
  const stopping = internalDestroyServices();
  release();
  await Promise.all([loading, stopping]);
  expect(destroyed).toBe(1);
});

test('eager 部分成功后 combine 失败，关停仍销毁已 init 的实例', async () => {
  let destroyed = 0;
  class Ok extends Service {
    ping() {
      return 1;
    }
    protected override async onDestroy() {
      destroyed += 1;
    }
  }
  class Bad extends Service {
    ping() {
      return 2;
    }
    protected override async onInit() {
      throw new Error('init-fail');
    }
    protected override async onDestroy() {
      destroyed += 10;
    }
  }

  await expect(
    combineServices(
      { ok: async () => Ok, bad: async () => Bad },
      { eager: ['ok', 'bad'] },
    ),
  ).rejects.toThrow('init-fail');
  await internalDestroyServices();
  expect(destroyed).toBe(1);
});

test('onDestroy 抛错后拒绝，且再次关停不再执行', async () => {
  let destroyed = 0;
  class A extends Service {
    ping() {
      return 1;
    }
    protected override async onDestroy() {
      destroyed += 1;
      throw new Error('destroy-boom');
    }
  }

  const services = await combineServices({ a: async () => A });
  await services.a.ping();
  await expect(internalDestroyServices()).rejects.toThrow('destroy-boom');
  expect(destroyed).toBe(1);
  await internalDestroyServices();
  expect(destroyed).toBe(1);
});

test('关停后代理拒绝再加载，避免脱管实例', async () => {
  let destroyed = 0;
  class A extends Service {
    ping() {
      return 1;
    }
    protected override async onDestroy() {
      destroyed += 1;
    }
  }

  const services = await combineServices({ a: async () => A });
  await services.a.ping();
  await internalDestroyServices();
  expect(destroyed).toBe(1);
  await expect(services.a.ping()).rejects.toThrow('服务正在关停，无法加载「a」');
  await internalDestroyServices();
  expect(destroyed).toBe(1);
});

test('关停中途新加载被拒绝，已有实例仍 onDestroy', async () => {
  let destroyed = 0;
  let releaseDestroy!: () => void;
  const destroyGate = new Promise<void>((resolve) => {
    releaseDestroy = resolve;
  });

  class SlowDestroy extends Service {
    ping() {
      return 1;
    }
    protected override async onDestroy() {
      await destroyGate;
      destroyed += 1;
    }
  }
  class Late extends Service {
    ping() {
      return 2;
    }
    protected override async onDestroy() {
      destroyed += 10;
    }
  }

  const services = await combineServices({
    a: async () => SlowDestroy,
    b: async () => Late,
  });
  await services.a.ping();

  const stopping = internalDestroyServices();
  await expect(services.b.ping()).rejects.toThrow('服务正在关停，无法加载「b」');
  releaseDestroy();
  await stopping;
  expect(destroyed).toBe(1);
});

test('internalDestroyServices 并发调用只执行一次 onDestroy', async () => {
  let destroyed = 0;
  class A extends Service {
    ping() {
      return 1;
    }
    protected override async onDestroy() {
      await sleep(30);
      destroyed += 1;
    }
  }

  const services = await combineServices({ a: async () => A });
  await services.a.ping();
  await Promise.all([internalDestroyServices(), internalDestroyServices()]);
  expect(destroyed).toBe(1);
});
