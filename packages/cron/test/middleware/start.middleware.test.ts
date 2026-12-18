import { TestConsoleApp, createTestConsoleLogger } from '../../../console/src/testing';
import { middleware } from '@aomex/common';
import { beforeEach, expect, test, vitest } from 'vitest';
import { start } from '../../src/middleware/start.middleware';
import { dirname, join } from 'path';
import sleep from 'sleep-promise';
import { Task } from '../../src/lib/task';
import { createConnection } from 'net';
import { stop } from '../../src/middleware/stop.middleware';
import { getPort } from '../mock/get-port';
import { Cron } from '../../src/lib/cron';
const testDir = dirname(import.meta.dirname);

let port: number;

beforeEach(async () => {
  port = await getPort();
});

test('无任务时自动结束', async () => {
  const app = new TestConsoleApp({
    mount: [
      start({ commanders: join(testDir, 'mock', 'commanders', 'empty.cmd.ts'), port }),
    ],
  });
  await expect(app.run('cron:start')).resolves.toBe(0);
});

test('非法端口报错', async () => {
  for (const badPort of [0, -1, 1.5, 65536]) {
    const errors: Error[] = [];
    const app = new TestConsoleApp({
      mount: [
        start({
          commanders: join(testDir, 'mock', 'commanders', 'empty.cmd.ts'),
          port: badPort,
        }),
      ],
    });
    app.on('error', (err) => {
      errors.push(err);
    });
    await expect(app.run('cron:start')).resolves.toBe(1);
    expect(errors[0]?.message).toBe(
      `定时任务使用了无效的服务端口：${badPort}（有效范围：1-65535）`,
    );
  }
});

test('执行任务', async () => {
  const spy = vitest.spyOn(Cron.prototype, 'start').mockImplementation(async () => {
    await sleep(1000);
  });
  const app = new TestConsoleApp({
    mount: [
      start({ commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'), port }),
    ],
  });
  const promise = app.run('cron:start');
  await sleep(500);
  expect(spy).toHaveBeenCalledTimes(1);
  await expect(promise).resolves.toBe(0);

  spy.mockRestore();
});

test('等待长任务完成后才能中断', { timeout: 9_000 }, async () => {
  const app = new TestConsoleApp({
    mount: [
      start({
        commanders: join(testDir, 'mock', 'commanders', 'start-delay.cmd.ts'),
        port,
      }),
    ],
  });
  const spy = vitest.spyOn(Cron.prototype, 'start').mockImplementation(async function (
    this: Cron,
  ) {
    this.runningLevel = 5;
    await sleep(5000);
    this.runningLevel = 0;
  });
  const promise = app.run('cron:start');
  await sleep(500);

  const client = createConnection({ port }, () => {
    client.write('cron:stop');
  });
  let str = '';
  await new Promise((resolve): void => {
    client.on('close', resolve);
    client.on('data', (data) => {
      str += data.toString();
    });
  });

  await expect(promise).resolves.toBe(0);
  expect(str).toMatchInlineSnapshot(`
    "{"runners":[]}
    {"runningPIDs":[]}
    {"runningPIDs":[]}
    "
  `);

  spy.mockRestore();
});

test('使用监听获取正在执行的任务', { timeout: 9_000 }, async () => {
  const app = new TestConsoleApp({
    mount: [
      start({
        commanders: join(testDir, 'mock', 'commanders', 'start-delay.cmd.ts'),
        port,
      }),
    ],
  });

  const startSpy = vitest
    .spyOn(Cron.prototype, 'start')
    .mockImplementation(() => sleep(3000));
  const getPIDSpy = vitest
    .spyOn(Cron.prototype, 'getPIDs')
    .mockImplementation(() => ['1123']);
  const promise = app.run('cron:start');
  await sleep(500);

  const client = createConnection({ port }, () => {
    client.write('cron:stats');
  });

  let str = '';
  await new Promise((resolve): void => {
    client.on('close', resolve);
    client.on('data', (data) => {
      str += data.toString();
      client.destroy();
    });
  });

  await promise;
  expect(str).toMatchInlineSnapshot(`
    "{"runners":[{"pid":"1123","command":"schedule:n","schedule":"*/2 * * * * *"},{"pid":"1123","command":"schedule:t","schedule":"*/2 * * * * *"}]}
    "
  `);

  getPIDSpy.mockRestore();
  startSpy.mockRestore();
});

test('使用cron:stop结束任务', { timeout: 15_000 }, async () => {
  const app = new TestConsoleApp({
    mount: [
      start({
        commanders: join(testDir, 'mock', 'commanders', 'start-delay.cmd.ts'),
        port,
      }),
      stop({ commanders: '', port }),
    ],
  });
  const spy = vitest
    .spyOn(Task.prototype, 'runChildProcess')
    .mockImplementation(async () => {
      await sleep(5000);
    });
  const promise = app.run('cron:start');
  await sleep(3000);

  await expect(app.run('cron:stop')).resolves.toBe(0);
  await expect(promise).resolves.toBe(0);

  spy.mockRestore();
});

test('控制连接出错时写入 logger', async () => {
  const logger = createTestConsoleLogger();
  const error = vitest.spyOn(logger, 'error').mockImplementation(() => {});
  const app = new TestConsoleApp({
    logger,
    mount: [
      start({ commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'), port }),
    ],
  });
  const spy = vitest.spyOn(Cron.prototype, 'start').mockImplementation(() => sleep(800));
  const promise = app.run('cron:start');
  await sleep(200);
  await new Promise<void>((resolve) => {
    const client = createConnection({ port }, () => {
      client.resetAndDestroy();
    });
    client.on('close', () => resolve());
    client.on('error', () => resolve());
  });
  await sleep(100);
  expect(
    error.mock.calls.some(
      ([err]) => err instanceof Error && 'code' in err && err.code === 'ECONNRESET',
    ),
  ).toBe(true);
  await promise;
  spy.mockRestore();
  error.mockRestore();
});

test.each(['SIGINT', 'SIGTERM'] as const)(
  '收到%s时停止任务',
  { timeout: 9_000 },
  async (signal) => {
    const stopSpy = vitest.spyOn(Cron.prototype, 'stop');
    const startSpy = vitest
      .spyOn(Cron.prototype, 'start')
      .mockImplementation(async function (this: Cron) {
        while (!this.stopping) {
          await sleep(50);
        }
      });
    const app = new TestConsoleApp({
      mount: [
        start({ commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'), port }),
      ],
    });
    const promise = app.run('cron:start');
    await sleep(500);

    process.emit(signal);
    await expect(promise).resolves.toBe(0);
    expect(stopSpy).toHaveBeenCalled();

    startSpy.mockRestore();
    stopSpy.mockRestore();
  },
);

test('不是cron:start指令则继续往后执行', async () => {
  const spy = vitest.fn();
  const app = new TestConsoleApp({
    mount: [
      start({ commanders: join(testDir, 'mock', 'commanders', 'empty.cmd.ts'), port }),
      middleware.console(spy),
    ],
  });
  await app.run('cron:start');
  expect(spy).toHaveBeenCalledTimes(0);

  await app.run('cron:start123');
  expect(spy).toHaveBeenCalledTimes(1);
});
