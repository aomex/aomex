import { internalDestroyServices } from '@aomex/common';
import path from 'node:path';
import timers from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, test, vitest } from 'vitest';
import { Logger, LOGGER_LEVELS, ConsoleTransport, type LogRecord } from '../src';
import { MockTransport } from './mocks/mock-transport';

afterEach(() => {
  vitest.restoreAllMocks();
});

const levelProbe = new Logger();

test('标准六级与 LOGGER_LEVELS 一致', () => {
  expect(LOGGER_LEVELS).toStrictEqual([
    'trace',
    'debug',
    'info',
    'warn',
    'error',
    'fatal',
  ]);
});

describe('resolveLevelGate / isLevelEnabled', () => {
  test('undefined 全开', () => {
    expect(levelProbe['resolveLevelGate'](undefined)).toStrictEqual({
      minIndex: 0,
      maxIndex: 5,
    });
    expect(levelProbe['isLevelEnabled']('trace', undefined)).toBe(true);
    expect(levelProbe['isLevelEnabled']('fatal', undefined)).toBe(true);
  });

  test('单个 level 视为最低门槛', () => {
    expect(levelProbe['resolveLevelGate']('warn')).toStrictEqual({
      minIndex: 3,
      maxIndex: 5,
    });
    expect(levelProbe['isLevelEnabled']('info', 'warn')).toBe(false);
    expect(levelProbe['isLevelEnabled']('warn', 'warn')).toBe(true);
    expect(levelProbe['isLevelEnabled']('fatal', 'warn')).toBe(true);
  });

  test('{ min, max } 闭区间', () => {
    expect(levelProbe['resolveLevelGate']({ min: 'info', max: 'error' })).toStrictEqual({
      minIndex: 2,
      maxIndex: 4,
    });
    expect(levelProbe['isLevelEnabled']('debug', { min: 'info', max: 'error' })).toBe(
      false,
    );
    expect(levelProbe['isLevelEnabled']('info', { min: 'info', max: 'error' })).toBe(
      true,
    );
    expect(levelProbe['isLevelEnabled']('error', { min: 'info', max: 'error' })).toBe(
      true,
    );
    expect(levelProbe['isLevelEnabled']('fatal', { min: 'info', max: 'error' })).toBe(
      false,
    );
  });

  test('只写 min 或 max', () => {
    expect(levelProbe['resolveLevelGate']({ min: 'error' })).toStrictEqual({
      minIndex: 4,
      maxIndex: 5,
    });
    expect(levelProbe['resolveLevelGate']({ max: 'debug' })).toStrictEqual({
      minIndex: 0,
      maxIndex: 1,
    });
  });

  test('min > max 全部拒绝', () => {
    expect(levelProbe['isLevelEnabled']('warn', { min: 'error', max: 'info' })).toBe(
      false,
    );
  });
});

test('六级方法可写日志', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });

  logger.trace('t');
  logger.debug('d');
  logger.info('i');
  logger.warn('w');
  logger.error('e');
  logger.fatal('f');
  await logger.flush();

  expect(transport.messages.map((m) => [m.level, m.message])).toStrictEqual([
    ['trace', 't'],
    ['debug', 'd'],
    ['info', 'i'],
    ['warn', 'w'],
    ['error', 'e'],
    ['fatal', 'f'],
  ]);
});

test('transport 按最低 level 过滤', async () => {
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport, level: 'warn' }],
  });

  logger.info('skip');
  logger.warn('w');
  logger.error('e');
  logger.fatal('f');
  await logger.flush();

  expect(transport.messages.map((m) => m.message)).toStrictEqual(['w', 'e', 'f']);
});

test('transport 按 { min, max } 过滤', async () => {
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport, level: { min: 'warn', max: 'error' } }],
  });

  logger.info('skip');
  logger.warn('w');
  logger.error('e');
  logger.fatal('skip');
  await logger.flush();

  expect(transport.messages.map((m) => m.message)).toStrictEqual(['w', 'e']);
});

test('无 transport 时写日志不抛错', async () => {
  const logger = new Logger({ transports: [] });
  expect(() => logger.info('x')).not.toThrow();
  await expect(logger.flush()).resolves.toBeUndefined();
});

test('关停时 flush 并调用 transport.onDestroy', async () => {
  const transport = new MockTransport();
  const consume = vitest.spyOn(transport, 'consume');
  const onDestroy = vitest.spyOn(transport, 'onDestroy');

  const logger = new Logger({ transports: [{ transport }] });
  logger.info('before-destroy');
  await logger.flush();
  await internalDestroyServices();

  expect(consume).toHaveBeenCalled();
  expect(onDestroy).toHaveBeenCalledOnce();
  expect(transport.messages).toHaveLength(1);
  expect(transport.messages[0]!.message).toBe('before-destroy');
});

test('ensureReady 登记 lifecycle：关停时自动销毁', async () => {
  const transport = new MockTransport();
  const onInit = vitest.spyOn(transport, 'onInit');
  const onDestroy = vitest.spyOn(transport, 'onDestroy');
  const logger = new Logger({ transports: [{ transport }] });

  logger.info('via-lifecycle');
  await logger.flush();
  expect(onInit).toHaveBeenCalledOnce();

  await internalDestroyServices();
  expect(onDestroy).toHaveBeenCalledOnce();
  expect(transport.messages[0]!.message).toBe('via-lifecycle');
});

test('关停后清空 ready，再次写日志可重新 onInit', async () => {
  const transport = new MockTransport();
  const onInit = vitest.spyOn(transport, 'onInit');
  const onDestroy = vitest.spyOn(transport, 'onDestroy');
  const logger = new Logger({ transports: [{ transport }] });

  logger.info('first');
  await logger.flush();
  expect(onInit).toHaveBeenCalledOnce();

  await internalDestroyServices();
  expect(onDestroy).toHaveBeenCalledOnce();

  logger.info('second');
  await logger.flush();
  expect(onInit).toHaveBeenCalledTimes(2);
  expect(transport.messages.map((m) => m.message)).toEqual(['first', 'second']);

  await internalDestroyServices();
  expect(onDestroy).toHaveBeenCalledTimes(2);
});

test('onInit 失败：清空 ready，下次可重试；write 不产生 unhandledRejection', async () => {
  let fail = true;
  let inits = 0;
  class FlakyTransport extends MockTransport {
    override async onInit(): Promise<void> {
      inits += 1;
      if (fail) throw new Error('init-boom');
    }
  }
  const transport = new FlakyTransport();
  const logger = new Logger({ transports: [{ transport }] });
  const rejections: unknown[] = [];
  const onReject = (reason: unknown) => {
    rejections.push(reason);
  };
  process.on('unhandledRejection', onReject);
  try {
    logger.info('queued');
    await timers.setTimeout(50);
    expect(rejections).toEqual([]);
    expect(inits).toBe(1);

    await expect(logger.flush()).rejects.toThrow('init-boom');
    expect(inits).toBe(2);

    fail = false;
    await logger.flush();
    expect(inits).toBe(3);
    expect(transport.messages.map((m) => m.message)).toEqual(['queued']);
    await internalDestroyServices();
  } finally {
    process.off('unhandledRejection', onReject);
  }
});

test('disabled transport 不调用 onDestroy', async () => {
  const active = new MockTransport();
  const disabled = new MockTransport();
  const onDestroy = vitest.spyOn(disabled, 'onDestroy');

  const logger = new Logger({
    transports: [{ transport: active }, { transport: disabled, disabled: true }],
  });
  logger.info('x');
  await logger.flush();
  await internalDestroyServices();

  expect(onDestroy).not.toHaveBeenCalled();
  expect(active.messages).toHaveLength(1);
});

test('子类可 override 标准 level 方法', async () => {
  const transport = new MockTransport();
  class DemoLogger extends Logger {
    override info(message: string): void;
    override info(err: unknown): void;
    override info(err: unknown, message: string): void;
    override info(messageOrError: unknown, message?: string): void {
      if (typeof messageOrError === 'string' && message === undefined) {
        this.write('info', `[app] ${messageOrError}`);
      } else {
        this.write(
          'info',
          messageOrError,
          message !== undefined ? `[app] ${message}` : undefined,
        );
      }
    }
  }

  const logger = new DemoLogger({ transports: [{ transport }] });
  logger.info('hi');
  await logger.flush();
  expect(transport.messages[0]!.message).toBe('[app] hi');
});

test('子类可新增业务 level 方法（落到标准 write）', async () => {
  const transport = new MockTransport();
  class DemoLogger extends Logger {
    audit(message: string) {
      this.write('info', message);
    }
  }

  const logger = new DemoLogger({ transports: [{ transport }] });
  logger.audit('paid');
  await logger.flush();
  expect(transport.messages[0]).toMatchObject({ level: 'info', message: 'paid' });
});

test('可使用内置 Console transport', async () => {
  const logger = new Logger({
    transports: [
      {
        transport: new ConsoleTransport({
          output: process.stdout,
        }),
        level: 'fatal',
      },
    ],
  });
  expect(() => logger.info('x')).not.toThrow();
  await logger.flush();
});

test('withBindings 写入带 bindings，可嵌套合并', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });

  await logger.withBindings({ requestId: 'r1' }, async () => {
    expect(logger.bindings()).toStrictEqual({ requestId: 'r1' });
    logger.info('outer');
    await logger.withBindings({ userId: 2, requestId: 'r2' }, async () => {
      expect(logger.bindings()).toStrictEqual({ requestId: 'r2', userId: 2 });
      logger.info('inner');
      logger.warn(new Error('soft'), 'handled');
    });
    logger.info('after-inner');
  });
  await logger.flush();

  expect(transport.messages[0]).toMatchObject({
    message: 'outer',
    bindings: { requestId: 'r1' },
  });
  expect(transport.messages[1]).toMatchObject({
    message: 'inner',
    bindings: { requestId: 'r2', userId: 2 },
  });
  expect(transport.messages[2]).toMatchObject({
    message: 'handled',
    bindings: { requestId: 'r2', userId: 2 },
    exception: { type: 'Error', message: 'soft' },
  });
  expect(transport.messages[3]).toMatchObject({
    message: 'after-inner',
    bindings: { requestId: 'r1' },
  });
  expect(logger.bindings()).toStrictEqual({});
});

test('空 bindings 不写入 LogRecord.bindings', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  await logger.withBindings({}, async () => {
    logger.info('plain');
  });
  await logger.flush();
  expect(transport.messages[0]!.bindings).toBeUndefined();
});

test('withBindings 回调必须返回 Promise', async () => {
  const logger = new Logger();
  const pending = logger.withBindings({ a: 1 }, async () => {
    expect(logger.bindings()).toStrictEqual({ a: 1 });
    return 42;
  });
  expect(pending).toBeInstanceOf(Promise);
  await expect(pending).resolves.toBe(42);
  expect(logger.bindings()).toStrictEqual({});
});

test('disabled transport 不 onInit / 不投递', async () => {
  const active = new MockTransport();
  const disabled = new MockTransport();
  const onInit = vitest.spyOn(disabled, 'onInit');
  const consume = vitest.spyOn(disabled, 'consume');

  const logger = new Logger({
    transports: [{ transport: active }, { transport: disabled, disabled: true }],
  });
  logger.info('only-active');
  await logger.flush();

  expect(onInit).not.toHaveBeenCalled();
  expect(consume).not.toHaveBeenCalled();
  expect(disabled.messages).toHaveLength(0);
  expect(active.messages).toHaveLength(1);
  expect(active.messages[0]!.message).toBe('only-active');
});

test('单个 transport consume 失败不影响其它出口与后续日志', async () => {
  const ok = new MockTransport();
  const bad = new MockTransport();
  vitest.spyOn(bad, 'consume').mockRejectedValue(new Error('sink down'));
  const reported = vitest.spyOn(console, 'error').mockImplementation(() => {});

  const logger = new Logger({
    transports: [{ transport: bad }, { transport: ok }],
  });
  logger.info('first');
  logger.info('second');
  await expect(logger.flush()).resolves.toBeUndefined();

  expect(ok.messages.map((m) => m.message)).toStrictEqual(['first', 'second']);
  expect(reported).toHaveBeenCalled();
  expect(String(reported.mock.calls[0]![0])).toMatch(
    /MockTransport consume failed:[\s\S]*sink down/,
  );
  reported.mockRestore();
});

test('consume 前会 await 全部 transport.onInit', async () => {
  const order: string[] = [];
  class SlowInitTransport extends MockTransport {
    override async onInit(): Promise<void> {
      order.push('onInit:start');
      await new Promise((r) => setTimeout(r, 40));
      order.push('onInit:done');
    }

    override async consume(message: LogRecord): Promise<void> {
      order.push('consume');
      await super.consume(message);
    }
  }

  const transport = new SlowInitTransport();
  const logger = new Logger({ transports: [{ transport }] });
  logger.info('after-init');
  await logger.flush();

  expect(order).toStrictEqual(['onInit:start', 'onInit:done', 'consume']);
  expect(transport.messages).toHaveLength(1);
});

test('flush 会等待 transport.onInit', async () => {
  let inited = false;
  class SlowInitTransport extends MockTransport {
    override async onInit(): Promise<void> {
      await new Promise((r) => setTimeout(r, 40));
      inited = true;
    }
  }

  const logger = new Logger({
    transports: [{ transport: new SlowInitTransport() }],
  });
  await logger.flush();
  expect(inited).toBe(true);
});

test('未显式 connect 时 flush / 投递会懒连接', async () => {
  let inited = false;
  class SlowInitTransport extends MockTransport {
    override async onInit(): Promise<void> {
      inited = true;
    }
  }

  const transport = new SlowInitTransport();
  const logger = new Logger({ transports: [{ transport }] });
  expect(inited).toBe(false);
  logger.info('lazy');
  await logger.flush();
  expect(inited).toBe(true);
  expect(transport.messages).toHaveLength(1);
});

test('多 transport 各自门槛', async () => {
  const t1 = new MockTransport();
  const t2 = new MockTransport();
  const logger = new Logger({
    transports: [
      { transport: t1, level: 'info' },
      { transport: t2, level: { min: 'warn', max: 'error' } },
    ],
  });

  logger.debug('d');
  logger.info('i');
  logger.warn('w');
  logger.error('e');
  logger.fatal('f');
  await logger.flush();

  expect(t1.messages.map((m) => m.message)).toStrictEqual(['i', 'w', 'e', 'f']);
  expect(t2.messages.map((m) => m.message)).toStrictEqual(['w', 'e']);
});

test('error(err) 序列化 stack，message 默认取 err.message', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  const err = new Error('boom');
  logger.error(err);
  await logger.flush();

  expect(transport.messages).toHaveLength(1);
  expect(transport.messages[0]).toMatchObject({
    level: 'error',
    message: 'boom',
    exception: {
      type: 'Error',
      message: 'boom',
      stack: err.stack,
    },
  });
});

/** 固定夹具根路径：避免与 `process.cwd()`（如容器 WORKDIR=/app）撞车导致默认 basePath 改写断言 */
const FIXTURE_ROOT = '/__aomex_logger_fixture__';

/** clean-stack 会把帧内 `\` 统一成 `/`，断言与拼栈都用正斜杠形态 */
const slashCwd = () => process.cwd().replaceAll('\\', '/');

const sampleDirtyStack = `Error: boom
    at business (${FIXTURE_ROOT}/src/foo.ts:10:5)
    at Object.<anonymous> (${FIXTURE_ROOT}/node_modules/lib/index.js:1:1)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)
    at Object.<anonymous> (${FIXTURE_ROOT}/.pnpm/x@1.0.0/node_modules/x/dist.js:2:3)
    at Function.Module.runMain (node:internal/modules/run_main:129:12)`;

const sampleCleanBusinessStack = `Error: boom\n    at business (${FIXTURE_ROOT}/src/foo.ts:10:5)`;

test('cleanStack 默认关闭，保留完整 stack', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  const err = new Error('boom');
  err.stack = sampleDirtyStack;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(sampleDirtyStack);
});

test('cleanStack: false 显式关闭', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }], cleanStack: false });
  const err = new Error('boom');
  err.stack = sampleDirtyStack;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(sampleDirtyStack);
});

test('cleanStack: true 去掉 node_modules 与 Node 内核帧', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }], cleanStack: true });
  const err = new Error('boom');
  err.stack = sampleDirtyStack;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(sampleCleanBusinessStack);
});

test('cleanStack: {} 等同于 true（仅删帧）', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }], cleanStack: {} });
  const err = new Error('boom');
  err.stack = sampleDirtyStack;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(sampleCleanBusinessStack);
});

test('cleanStack.nodeModules: false 保留依赖帧，仍去掉 Node 内核帧', async () => {
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport }],
    cleanStack: { nodeModules: false },
  });
  const err = new Error('boom');
  err.stack = sampleDirtyStack;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(
    `Error: boom
    at business (${FIXTURE_ROOT}/src/foo.ts:10:5)
    at Object.<anonymous> (${FIXTURE_ROOT}/node_modules/lib/index.js:1:1)
    at Object.<anonymous> (${FIXTURE_ROOT}/.pnpm/x@1.0.0/node_modules/x/dist.js:2:3)`,
  );
});

test('cleanStack.nodeModules: false + 默认 pretty/basePath 相对化 cwd 下路径', async () => {
  const cwd = slashCwd();
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport }],
    cleanStack: { nodeModules: false },
  });
  const err = new Error('boom');
  err.stack = `Error: boom
    at business (${cwd}/src/foo.ts:10:5)
    at Object.<anonymous> (${cwd}/node_modules/lib/index.js:1:1)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)`;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(
    `Error: boom
    at business (src/foo.ts:10:5)
    at Object.<anonymous> (node_modules/lib/index.js:1:1)`,
  );
});

test('cleanStack.nodeModules: true 显式去掉依赖帧', async () => {
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport }],
    cleanStack: { nodeModules: true },
  });
  const err = new Error('boom');
  err.stack = sampleDirtyStack;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(sampleCleanBusinessStack);
});

test('cleanStack.exclude 按路径关键词丢帧，并与 nodeModules 叠加', async () => {
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport }],
    cleanStack: {
      exclude: ['/generated/', 'webpack'],
      basePath: false,
      pretty: false,
    },
  });
  const err = new Error('boom');
  err.stack = `Error: boom
    at business (${FIXTURE_ROOT}/src/foo.ts:10:5)
    at build (${FIXTURE_ROOT}/generated/client.ts:2:1)
    at bundle (${FIXTURE_ROOT}/.webpack/main.js:3:3)
    at Object.<anonymous> (${FIXTURE_ROOT}/node_modules/lib/index.js:1:1)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)`;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(
    `Error: boom\n    at business (${FIXTURE_ROOT}/src/foo.ts:10:5)`,
  );
});

test('cleanStack.exclude 在 nodeModules: false 时仍生效；空串忽略', async () => {
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport }],
    cleanStack: {
      nodeModules: false,
      exclude: ['', '/generated/'],
      basePath: false,
      pretty: false,
    },
  });
  const err = new Error('boom');
  err.stack = `Error: boom
    at business (${FIXTURE_ROOT}/src/foo.ts:10:5)
    at build (${FIXTURE_ROOT}/generated/client.ts:2:1)
    at Object.<anonymous> (${FIXTURE_ROOT}/node_modules/lib/index.js:1:1)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)`;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(
    `Error: boom
    at business (${FIXTURE_ROOT}/src/foo.ts:10:5)
    at Object.<anonymous> (${FIXTURE_ROOT}/node_modules/lib/index.js:1:1)`,
  );
});

test('cleanStack 单次清洗：cwd 根目录入口帧相对化后仍保留', async () => {
  const cwd = slashCwd();
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }], cleanStack: true });
  const err = new Error('boom');
  // clean-stack 对「已是」`at fn (index.js:1:1)` 会当旧内核帧丢掉；
  // 我们只清洗一次，先按绝对路径过滤再 basePath，根入口应保留为相对路径。
  err.stack = `Error: boom
    at main (${cwd}/index.js:1:1)
    at boot (${cwd}/src/boot.ts:2:3)
    at Module._compile (node:internal/modules/cjs/loader:1:1)`;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(
    `Error: boom\n    at main (index.js:1:1)\n    at boot (src/boot.ts:2:3)`,
  );
});

test('cleanStack 默认 pretty：去掉 file://', async () => {
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport }],
    cleanStack: { basePath: false },
  });
  const err = new Error('boom');
  err.stack = `Error: boom
    at business (file:///tmp/project/src/foo.ts:10:5)
    at Object.<anonymous> (/tmp/project/node_modules/lib/index.js:1:1)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)`;
  logger.error(err);
  await logger.flush();
  const stack = transport.messages[0]!.exception!.stack!;
  expect(stack).not.toContain('file://');
  expect(stack).not.toContain('node_modules');
  expect(stack).not.toContain('node:internal');
  expect(stack).toContain('/tmp/project/src/foo.ts:10:5');
});

test('cleanStack.pretty: false 保留 file://', async () => {
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport }],
    cleanStack: { pretty: false, basePath: false },
  });
  const err = new Error('boom');
  err.stack = `Error: boom
    at business (file:///tmp/project/src/foo.ts:10:5)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)`;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toContain(
    'file:///tmp/project/src/foo.ts:10:5',
  );
});

test('cleanStack.basePath 转为相对路径', async () => {
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport }],
    cleanStack: { basePath: '/tmp/project' },
  });
  const err = new Error('boom');
  err.stack = `Error: boom
    at business (/tmp/project/src/foo.ts:10:5)
    at Object.<anonymous> (/tmp/project/node_modules/lib/index.js:1:1)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)`;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(
    `Error: boom\n    at business (src/foo.ts:10:5)`,
  );
});

test('cleanStack 默认 basePath 为 process.cwd()', async () => {
  const cwd = slashCwd();
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }], cleanStack: true });
  const err = new Error('boom');
  err.stack = `Error: boom
    at business (${cwd}/src/foo.ts:10:5)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)`;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(
    `Error: boom\n    at business (src/foo.ts:10:5)`,
  );
});

test('cleanStack.basePath: false 不相对化（并关 pretty 以免收成 ~）', async () => {
  const cwd = slashCwd();
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport }],
    cleanStack: { basePath: false, pretty: false },
  });
  const err = new Error('boom');
  err.stack = `Error: boom
    at business (${cwd}/src/foo.ts:10:5)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)`;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(
    `Error: boom\n    at business (${cwd}/src/foo.ts:10:5)`,
  );
});

test('cleanStack 默认 pretty + basePath 缩短项目路径', async () => {
  const cwd = slashCwd();
  const transport = new MockTransport();
  const logger = new Logger({
    transports: [{ transport }],
    cleanStack: true,
  });
  // Windows 上 `file://${cwd}` 会拼成非法的 `file://D:/...`（少一个 /），
  // clean-stack 的 basePath 匹配不到；须用 pathToFileURL 得到 `file:///D:/...`。
  const fileUrl = pathToFileURL(path.join(process.cwd(), 'src', 'foo.ts')).href;
  const err = new Error('boom');
  err.stack = `Error: boom
    at business (${fileUrl}:10:5)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)`;
  logger.error(err);
  await logger.flush();
  const stack = transport.messages[0]!.exception!.stack!;
  expect(stack).not.toContain('file://');
  expect(stack).not.toContain(cwd);
  expect(stack).toContain('at business (src/foo.ts:10:5)');
});

test('cleanStack: true 同步清洗 cause 链', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }], cleanStack: true });
  const cause = new TypeError('bad');
  cause.stack = `TypeError: bad
    at root (${FIXTURE_ROOT}/src/root.ts:1:1)
    at Object.<anonymous> (${FIXTURE_ROOT}/node_modules/dep/index.js:3:3)
    at Module._compile (node:internal/modules/cjs/loader:1:1)`;
  const err = new Error('outer', { cause });
  err.stack = sampleDirtyStack;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(sampleCleanBusinessStack);
  expect(transport.messages[0]!.exception?.cause?.stack).toBe(
    `TypeError: bad\n    at root (${FIXTURE_ROOT}/src/root.ts:1:1)`,
  );
});

test('cleanStack: true 仅剩内核/依赖帧时仍保留错误首行', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }], cleanStack: true });
  const err = new Error('empty');
  err.stack = `Error: empty
    at Object.<anonymous> (/app/node_modules/lib/index.js:1:1)
    at Module._compile (node:internal/modules/cjs/loader:1521:14)`;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe('Error: empty');
});

test('子类可 override cleanErrorStack', async () => {
  class CustomCleanLogger extends Logger {
    protected override cleanErrorStack(stack: string): string {
      return stack
        .split('\n')
        .filter((line) => !line.includes('omit'))
        .join('\n');
    }
  }
  const transport = new MockTransport();
  const logger = new CustomCleanLogger({
    transports: [{ transport }],
    cleanStack: true,
  });
  const err = new Error('x');
  err.stack = `Error: x
    at keep (/app/src/a.ts:1:1)
    at omit (/app/src/b.ts:2:2)`;
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.stack).toBe(
    `Error: x\n    at keep (/app/src/a.ts:1:1)`,
  );
});

test('error(err, message) 自定义 message，仍带 exception', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  const cause = new TypeError('bad');
  const err = new Error('outer', { cause });
  logger.error(err, 'checkout failed');
  await logger.flush();

  expect(transport.messages[0]).toMatchObject({
    level: 'error',
    message: 'checkout failed',
    exception: {
      type: 'Error',
      message: 'outer',
      stack: err.stack,
      cause: {
        type: 'TypeError',
        message: 'bad',
        stack: cause.stack,
      },
    },
  });
});

test('warn(err) 可带错误栈（可恢复异常）', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  const err = new Error('soft');
  logger.warn(err, 'handled');
  await logger.flush();
  expect(transport.messages[0]).toMatchObject({
    level: 'warn',
    message: 'handled',
    exception: { type: 'Error', message: 'soft' },
  });
});

test('循环 cause 不炸栈', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  const a = new Error('a');
  const b = new Error('b', { cause: a });
  (a as Error & { cause: Error }).cause = b;
  logger.error(a);
  await logger.flush();
  expect(transport.messages[0]!.exception?.cause?.message).toBe('b');
  expect(transport.messages[0]!.exception?.cause?.cause).toMatchObject({
    type: 'Error',
    message: '[Circular]',
  });
});

test('无 name / 无 stack 的 Error 仍可序列化', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  const err = new Error('x');
  err.name = '';
  err.stack = undefined;
  const circular = new Error('c');
  circular.name = '';
  (circular as Error & { cause: Error }).cause = circular;
  logger.error(err);
  logger.error(circular);
  await logger.flush();
  expect(transport.messages[0]!.exception).toMatchObject({
    type: 'Error',
    message: 'x',
  });
  expect(transport.messages[0]!.exception?.stack).toBeUndefined();
  expect(transport.messages[1]!.exception?.cause).toMatchObject({
    type: 'Error',
    message: '[Circular]',
  });
});

test('unknown（非 Error）可直接记入 exception', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  const caught: unknown = { code: 42 };
  logger.error(caught, 'from catch');
  logger.error(404);
  logger.error(null);
  logger.error(undefined);
  await logger.flush();

  expect(transport.messages[0]).toMatchObject({
    message: 'from catch',
    exception: { type: 'Object', message: '{"code":42}' },
  });
  expect(transport.messages[1]).toMatchObject({
    message: '404',
    exception: { type: 'number', message: '404' },
  });
  expect(transport.messages[2]).toMatchObject({
    message: 'null',
    exception: { type: 'null', message: 'null' },
  });
  expect(transport.messages[3]).toMatchObject({
    message: 'undefined',
    exception: { type: 'undefined', message: 'undefined' },
  });
});

test('仅传 string 仍是纯 message，不挂 exception', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  logger.error('plain');
  await logger.flush();
  expect(transport.messages[0]).toMatchObject({ message: 'plain' });
  expect(transport.messages[0]!.exception).toBeUndefined();
});

test('非 Error 的 cause 也会降级序列化', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  const err = new Error('outer');
  (err as Error & { cause: unknown }).cause = 'root-cause';
  logger.error(err);
  await logger.flush();
  expect(transport.messages[0]!.exception?.cause).toMatchObject({
    type: 'string',
    message: 'root-cause',
  });
});

test('serializeUnknown：循环对象与 JSON 失败', () => {
  const circular: Record<string, unknown> = {};
  circular['self'] = circular;
  expect(levelProbe['serializeUnknown'](circular)).toMatchObject({
    type: 'Object',
    message: '[object Object]',
  });

  const seen = new WeakSet<object>();
  seen.add(circular);
  expect(levelProbe['serializeUnknown'](circular, seen)).toMatchObject({
    type: 'Object',
    message: '[Circular]',
  });
});

test('Error.isError：仿 Error 对象不当真 Error；跨 realm Error 仍识别', async () => {
  const fake = Object.create(Error.prototype) as { name: string; message: string };
  fake.name = 'TypeError';
  fake.message = 'fake';
  expect(fake instanceof Error).toBe(true);
  expect(Error.isError(fake)).toBe(false);
  expect(levelProbe['serializeUnknown'](fake)).toMatchObject({
    message: expect.stringContaining('fake'),
  });
  expect(levelProbe['serializeUnknown'](fake).stack).toBeUndefined();

  const { runInNewContext } = await import('node:vm');
  const crossRealm = runInNewContext('new TypeError("boom")') as Error;
  expect(crossRealm instanceof Error).toBe(false);
  expect(Error.isError(crossRealm)).toBe(true);
  expect(levelProbe['serializeUnknown'](crossRealm)).toMatchObject({
    type: 'TypeError',
    message: 'boom',
  });
  expect(levelProbe['serializeUnknown'](crossRealm).stack).toBeTruthy();
});

test('flush 会等异步消费结束', async () => {
  const transport = new MockTransport();
  const logger = new Logger({ transports: [{ transport }] });
  logger.info('hello');
  expect(transport.messages).toHaveLength(0);
  await logger.flush();
  expect(transport.messages).toHaveLength(1);
});
