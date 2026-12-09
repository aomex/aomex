import { describe, expect, test, vitest } from 'vitest';
import { type ConsoleApp } from '@aomex/console';
import { Cron } from '../../src/lib/cron';
import type { CronOptions, CronsOptions } from '../../src/lib/type';
import sleep from 'sleep-promise';
import { createTestConsoleLogger } from '../../../console/src/testing';

function createCron(
  options: CronOptions &
    Omit<CronsOptions, 'port' | 'commanders'> & {
      command: string;
      crontab?: Cron[];
      commanders?: CronsOptions['commanders'];
      port?: number;
    },
  logger: ConsoleApp.Logger = createTestConsoleLogger(),
) {
  const { crontab = [], commanders = '', port = 0, ...rest } = options;
  return new Cron({ ...rest, commanders, port, crontab }, logger);
}

test('时间', () => {
  expect(
    createCron({
      time: '0 *   1-4 *   2',
      command: '',
      commanders: '',
    }).time,
  ).toMatchInlineSnapshot(`"0 0 * 1-4 * 2"`);

  expect(
    createCron({
      time: '*/2  0 *   1-4 *   2',
      command: '',
      commanders: '',
    }).time,
  ).toMatchInlineSnapshot(`"*/2 0 * 1-4 * 2"`);

  expect(
    createCron({
      second: '*/10',
      minute: 5,
      hour: 3,
      month: 10,
      dayOfMonth: '*/2',
      dayOfWeek: '2-5',
      command: '',
      commanders: '',
    }).time,
  ).toMatchInlineSnapshot(`"*/10 5 3 */2 10 2-5"`);

  expect(
    createCron({
      minute: 5,
      command: '',
      commanders: '',
    }).time,
  ).toMatchInlineSnapshot(`"0 5 * * * *"`);

  // 短于 5 段：拒绝（避免 cron-parser 前补导致 `*/2` → `0 * * * * */2`）
  expect(
    () =>
      createCron({
        time: '*/2',
        command: 'foo:bar',
        commanders: '',
      }).time,
  ).toThrowErrorMatchingInlineSnapshot(
    `[Error: 定时任务 foo:bar 的 Cron 表达式无效：*/2]`,
  );

  expect(
    () =>
      createCron({
        time: '* *',
        command: 'foo:bar',
        commanders: '',
      }).time,
  ).toThrowErrorMatchingInlineSnapshot(
    `[Error: 定时任务 foo:bar 的 Cron 表达式无效：* *]`,
  );

  expect(
    () =>
      createCron({
        time: 'not-a-cron',
        command: 'foo:bar',
        commanders: '',
      }).time,
  ).toThrowErrorMatchingInlineSnapshot(
    `[Error: 定时任务 foo:bar 的 Cron 表达式无效：not-a-cron]`,
  );

  expect(
    () =>
      createCron({
        time: '* * * * * * *',
        command: 'foo:bar',
        commanders: '',
      }).time,
  ).toThrowErrorMatchingInlineSnapshot(
    `[Error: 定时任务 foo:bar 的 Cron 表达式无效：* * * * * * *]`,
  );
});

test('stuckTimeout 接受毫秒数和带单位时长，并解析为毫秒', () => {
  expect(
    createCron({
      time: '* * * * *',
      command: '',
      commanders: '',
    }).stuckTimeout,
  ).toBe(1_200_000);
  expect(
    createCron({
      time: '* * * * *',
      command: '',
      commanders: '',
      stuckTimeout: 1_000,
    }).stuckTimeout,
  ).toBe(1_000);
  expect(
    createCron({
      time: '* * * * *',
      command: '',
      commanders: '',
      stuckTimeout: '10m',
    }).stuckTimeout,
  ).toBe(600_000);
  expect(
    createCron({
      time: '* * * * *',
      command: '',
      commanders: '',
      stuckTimeout: '1.5s',
    }).stuckTimeout,
  ).toBe(1_500);

  expect(() =>
    createCron({
      time: '* * * * *',
      command: 'foo:bar',
      commanders: '',
      stuckTimeout: 0,
    }),
  ).toThrow('定时任务 foo:bar 的卡住超时无效：0（必须大于 0）');
  expect(() =>
    createCron({
      time: '* * * * *',
      command: 'foo:bar',
      commanders: '',
      stuckTimeout: '0s',
    }),
  ).toThrow('定时任务 foo:bar 的卡住超时无效：0s（必须大于 0）');

  for (const stuckTimeout of [-1, Number.NaN, Number.POSITIVE_INFINITY] as const) {
    expect(() =>
      createCron({
        time: '* * * * *',
        command: '',
        commanders: '',
        stuckTimeout,
      }),
    ).toThrow(/无效的时长/);
  }
  expect(() =>
    createCron({
      time: '* * * * *',
      command: '',
      commanders: '',
      // @ts-expect-error 无单位字符串不是 DurationInput，运行时仍拒绝
      stuckTimeout: '10',
    }),
  ).toThrow(/无效的时长/);
});

test('转换为字符串', async () => {
  expect(
    createCron({
      time: '* * * * * *',
      command: 'schedule:command',
      commanders: '/path/to',
    }).toString(),
  ).toMatchInlineSnapshot(`"* * * * * * aomex schedule:command"`);

  expect(
    createCron({
      time: '* * */2 * *',
      command: 'schedule:command',
      commanders: '/path/to',
      args: ['--hello', 'world', '-x', 'foo bar'],
      concurrent: 5,
    }).toString(),
  ).toMatchInlineSnapshot(
    `"0 * * */2 * * aomex schedule:command --hello world -x "foo bar""`,
  );
});

test('转换为对象', async () => {
  const parser = createCron({
    time: '* * */2 * *',
    command: 'schedule:command',
    commanders: '/path/to',
    args: ['--hello', 'world'],
    concurrent: 5,
  });

  expect(JSON.stringify(parser.toJSON())).toBe(JSON.stringify(parser));
  expect(parser.toJSON()).toMatchInlineSnapshot(`
    {
      "argv": [
        "schedule:command",
        "--hello",
        "world",
      ],
      "command": "schedule:command",
      "concurrent": 5,
      "time": "0 * * */2 * *",
      "waitingTimeout": 10000,
    }
  `);
});

describe('执行', () => {
  test('start后可以通过stop退出', async () => {
    const cron = createCron({ commanders: '', command: '', time: '* * * * *' });
    const spy = vitest.fn();
    const promise = cron.start().finally(spy);
    await sleep(1000);
    expect(spy).toHaveBeenCalledTimes(0);
    cron.stop();
    await promise;
  });

  test('单轮失败写入 logger，调度继续', async () => {
    const logger = createTestConsoleLogger();
    const error = vitest.spyOn(logger, 'error').mockImplementation(() => {});
    const cron = createCron(
      { commanders: '', command: 'foo:bar', time: '* * * * * *' },
      logger,
    );
    vitest.spyOn(cron.cache, 'setNX').mockRejectedValue(new Error('redis down'));
    const promise = cron.start();
    await sleep(2_000);
    cron.stop();
    await promise;
    expect(error.mock.calls.length).toBeGreaterThan(0);
    expect(error.mock.calls[0]![0]).toEqual(
      expect.objectContaining({ message: 'redis down' }),
    );
    expect(error.mock.calls[0]![1]).toBe('定时任务 foo:bar 本轮执行失败，调度继续');
  });

  test('delay 到点后结束并清掉句柄', async () => {
    vitest.useFakeTimers();
    try {
      const cron = createCron({ commanders: '', command: '', time: '* * * * *' });
      const done = vitest.fn();
      void cron.delay(1_000).then(done);
      expect(cron.handle).toBeTruthy();
      await vitest.advanceTimersByTimeAsync(1_000);
      expect(done).toHaveBeenCalledTimes(1);
      expect(cron.handle).toBeNull();
    } finally {
      vitest.useRealTimers();
    }
  });

  test('stop 会提前结束正在等待的 delay', async () => {
    vitest.useFakeTimers();
    try {
      const cron = createCron({ commanders: '', command: '', time: '* * * * *' });
      const done = vitest.fn();
      void cron.delay(60_000).then(done);
      cron.stop();
      await vitest.advanceTimersByTimeAsync(0);
      expect(done).toHaveBeenCalledTimes(1);
      expect(cron.stopping).toBe(true);
    } finally {
      vitest.useRealTimers();
    }
  });

  test('没有下一个任务时自动结束', async () => {
    const cron = createCron({ commanders: '', command: '', time: '* * * * *' });
    vitest.spyOn(cron.cronExpression, 'hasNext').mockImplementation(() => false);
    await cron.start();
  });
});

test('队列等待时间不能超过任务时间间隔', () => {
  const cron = createCron({ time: '* * * * *', command: '', commanders: '' });

  expect(cron.getWaitingTimeout(20_000)).toBe(10_000);
  expect(cron.getWaitingTimeout(10_000)).toBe(10_000);
  expect(cron.getWaitingTimeout(6_000)).toBe(6_000);
  expect(cron.getWaitingTimeout(-30_000)).toBe(10_000);

  expect(
    createCron({
      command: '',
      commanders: '',
      waitingTimeout: 40_000,
    }).getWaitingTimeout(60_000),
  ).toBe(40_000);
  expect(
    createCron({
      command: '',
      commanders: '',
      waitingTimeout: '30s',
    }).getWaitingTimeout(60_000),
  ).toBe(30_000);
  expect(
    createCron({
      command: '',
      commanders: '',
      waitingTimeout: '1m',
    }).getWaitingTimeout(120_000),
  ).toBe(60_000);
  expect(
    createCron({
      command: '',
      commanders: '',
      waitingTimeout: 0,
    }).getWaitingTimeout(60_000),
  ).toBe(0);

  expect(() =>
    createCron({
      command: '',
      commanders: '',
      waitingTimeout: -1,
    }),
  ).toThrow(/无效的时长/);
  expect(() =>
    createCron({
      command: '',
      commanders: '',
      // @ts-expect-error 无单位字符串不是 DurationInput，运行时仍拒绝
      waitingTimeout: '10',
    }),
  ).toThrow(/无效的时长/);
});

test('跨cron汇总全局运行与获胜层级', () => {
  const crontab: Cron[] = [];
  const cron1 = createCron({ commanders: '', command: 'a', crontab });
  const cron2 = createCron({ commanders: '', command: 'b', crontab });
  crontab.push(cron1, cron2);

  expect(cron1.globalRunningLevel).toBe(0);
  expect(cron1.globalWinnerLevel).toBe(0);

  cron1.runningLevel = 2;
  cron2.runningLevel = 3;
  expect(cron1.globalRunningLevel).toBe(5);
  expect(cron2.globalRunningLevel).toBe(5);

  cron1['_tasks'].add({ pid: '1' } as never);
  cron2['_tasks'].add({ pid: '2' } as never);
  cron2['_tasks'].add({ pid: '3' } as never);
  expect(cron1.globalWinnerLevel).toBe(3);
  expect(cron2.globalWinnerLevel).toBe(3);
});

test('有两个cronParser', () => {
  const cron = createCron({ time: '* * * * *', command: '', commanders: '' });

  cron.cronExpression.next();
  expect(cron.cronExpression.next().getTime()).toBe(
    cron.cronExpressionForNext.next().getTime(),
  );

  cron.cronExpression.next();
  cron.cronExpressionForNext.next();
  expect(cron.cronExpression.next().getTime()).toBe(
    cron.cronExpressionForNext.next().getTime(),
  );
});
