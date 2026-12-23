import { TestConsoleApp } from '../../../console/src/testing';
import { expect, test, vitest } from 'vitest';
import { crons } from '../../src';
import {
  Commander,
  commanders,
  ConsoleMiddleware,
  collectConsoleDocument,
  terminal,
  type ConsoleDocument,
} from '@aomex/console';
import { middleware } from '@aomex/common';
import { dirname, join } from 'node:path';
import { getPort } from '../mock/get-port';

const testDir = dirname(import.meta.dirname);

test('是中间件组', () => {
  expect(crons({ commanders: '', port: 9786 })).toBeInstanceOf(ConsoleMiddleware);
});

test('非法 maxOldSpaceSize 在 crons() 时拒绝', () => {
  expect(() =>
    crons({ commanders: '', port: 9786, child: { maxOldSpaceSize: 0 } }),
  ).toThrow('定时任务 crons 的 maxOldSpaceSize 无效：0（必须是大于 0 的整数，单位 MiB）');
});

test('非法百分比 maxOldSpaceSize 在 crons() 时拒绝', () => {
  expect(() =>
    crons({ commanders: '', port: 9786, child: { maxOldSpaceSize: '101%' } }),
  ).toThrow(
    '定时任务 crons 的 maxOldSpaceSize 无效：101%（百分比必须大于 0 且不超过 100，例如 20%）',
  );
});

test('非法 v8PoolSize 在 crons() 时拒绝', () => {
  expect(() => crons({ commanders: '', port: 9786, child: { v8PoolSize: 0 } })).toThrow(
    "定时任务 crons 的 v8PoolSize 无效：0（必须是 1 到 16 的整数，或 'system'）",
  );
});

test('文档', async () => {
  const docs: ConsoleDocument.Document = {};

  await collectConsoleDocument({
    document: docs,
    middlewareList: [crons({ commanders: '', port: 9786 })],
    app: new TestConsoleApp({}),
  });
  expect(docs).toMatchInlineSnapshot(`
    {
      "cron:eject": {
        "summary": "导出定时任务列表",
      },
      "cron:start": {
        "summary": "启动定时任务",
      },
      "cron:stats": {
        "summary": "查看定时任务执行状态",
      },
      "cron:stop": {
        "summary": "停止定时任务",
      },
    }
  `);
});

test('非 cron 指令继续往后执行', async () => {
  const spy = vitest.fn();
  const commander = new Commander();
  commander.create('ping', {
    action: spy,
  });
  const app = new TestConsoleApp({
    mount: [crons({ commanders: '', port: 9786 }), commanders([commander])],
  });

  await expect(app.run('ping')).resolves.toBe(0);
  expect(spy).toHaveBeenCalledTimes(1);
});

test('未匹配指令时继续往后执行', async () => {
  const spy = vitest.fn();
  const app = new TestConsoleApp({
    mount: [crons({ commanders: '', port: 9786 }), middleware.console(spy)],
  });

  await app.run('cron:eject123');
  expect(spy).toHaveBeenCalledTimes(1);
});

test('未匹配指令时推荐 cron 指令', async () => {
  const app = new TestConsoleApp({
    mount: [crons({ commanders: '', port: 9786 })],
  });
  const errors: Error[] = [];
  app.on('error', (err) => {
    errors.push(err);
  });

  await expect(app.run('cron:eject123')).resolves.toBe(1);
  expect(errors[0]?.message).toBe(
    '命令「cron:eject123」不存在，你是说「aomex cron:eject」吗？',
  );
});

test('通过 crons() 启动空任务列表', async () => {
  const port = await getPort();
  const app = new TestConsoleApp({
    mount: [
      crons({
        commanders: join(testDir, 'mock', 'commanders', 'empty.cmd.ts'),
        port,
      }),
    ],
  });
  await expect(app.run('cron:start')).resolves.toBe(0);
});

test('通过 crons() 导出任务列表', async () => {
  const app = new TestConsoleApp({
    mount: [
      crons({
        commanders: join(testDir, 'mock', 'commanders', 'eject.cmd.ts'),
        port: 9786,
      }),
    ],
  });
  const spy = vitest.spyOn(console, 'log').mockImplementation(() => {});
  await app.run('cron:eject');
  expect(spy).toHaveBeenLastCalledWith(
    `*/10 * * * * * aomex schedule:a
0 * * * * * aomex schedule:c`,
  );
  spy.mockRestore();
});

test('通过 crons() 在未启动时查看状态', async () => {
  const port = await getPort();
  const app = new TestConsoleApp({
    mount: [crons({ commanders: '', port })],
  });
  const spy = vitest.spyOn(terminal, 'printWarning');
  await expect(app.run('cron:stats')).resolves.toBe(0);
  expect(spy).toHaveBeenCalledWith(`定时任务未启动，端口：${port}`);
  spy.mockRestore();
});

test('通过 crons() 在未启动时停止任务', async () => {
  const port = await getPort();
  const app = new TestConsoleApp({
    mount: [crons({ commanders: '', port })],
  });
  const spy = vitest.spyOn(terminal, 'printWarning');
  await expect(app.run('cron:stop')).resolves.toBe(0);
  expect(spy).toHaveBeenCalledWith(`定时任务未启动，端口：${port}`);
  spy.mockRestore();
});
