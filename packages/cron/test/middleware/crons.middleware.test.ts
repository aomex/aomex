import { TestConsoleApp } from '../../../console/src/testing';
import { expect, test } from 'vitest';
import { crons } from '../../src';
import {
  ConsoleMiddleware,
  collectConsoleDocument,
  type ConsoleDocument,
} from '@aomex/console';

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
