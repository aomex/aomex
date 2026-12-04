import { expect, test, vitest } from 'vitest';
import { CronMiddleware, cron } from '../../src';
import {
  ENV_CRON,
  ENV_CRON_EXECUTION_TIME,
  ENV_CRON_NEXT_SCHEDULE_TIME,
  ENV_CRON_SCHEDULE_TIME,
  TELL_CHILD_RESOLVE,
  TELL_CHILD_STOP,
  TELL_PARENT_ENDED,
  TELL_PARENT_RENEW,
  TELL_PARENT_INIT,
} from '../../src/lib/constant';

test('中间件', () => {
  expect(cron('')).toBeInstanceOf(CronMiddleware);
});

test('传递字符串为定时表达式', () => {
  const md = cron('* * * * *');
  expect(md['options']).toMatchInlineSnapshot(`
    {
      "time": "* * * * *",
    }
  `);
});

const cronEnvKeys = [
  ENV_CRON,
  ENV_CRON_SCHEDULE_TIME,
  ENV_CRON_EXECUTION_TIME,
  ENV_CRON_NEXT_SCHEDULE_TIME,
] as const;

async function runCronChild(
  action: (
    ctx: { cron: CronContext },
    emit: (message: string) => void,
  ) => void | Promise<void>,
  options?: { nextInMs?: number },
) {
  const sent: string[] = [];
  const handlers: Array<(message: string) => void> = [];
  const originalSend = process.send;
  const originalOn = process.on.bind(process);
  const originalRemove = process.removeListener.bind(process);
  const previousEnv = Object.fromEntries(
    cronEnvKeys.map((key) => [key, process.env[key]]),
  );

  process.send = ((message: string) => {
    sent.push(message);
    if (message === TELL_PARENT_INIT) {
      queueMicrotask(() => {
        for (const handler of handlers) handler(TELL_CHILD_RESOLVE);
      });
    }
    return true;
  }) as NonNullable<typeof process.send>;
  const onSpy = vitest.spyOn(process, 'on').mockImplementation(((
    event: string,
    handler: (...args: unknown[]) => void,
  ) => {
    if (event === 'message') handlers.push(handler as (message: string) => void);
    else originalOn(event, handler);
    return process;
  }) as typeof process.on);
  const removeSpy = vitest.spyOn(process, 'removeListener').mockImplementation(((
    event: string,
    handler: (...args: unknown[]) => void,
  ) => {
    if (event !== 'message') originalRemove(event, handler);
    return process;
  }) as typeof process.removeListener);

  process.env[ENV_CRON] = '1';
  const now = new Date().toISOString();
  process.env[ENV_CRON_SCHEDULE_TIME] = now;
  process.env[ENV_CRON_EXECUTION_TIME] = now;
  process.env[ENV_CRON_NEXT_SCHEDULE_TIME] = new Date(
    Date.now() + (options?.nextInMs ?? 60_000),
  ).toISOString();

  try {
    const middleware = cron({ minute: '*' });
    const ctx = {} as { cron: CronContext };
    const emit = (message: string) => {
      for (const handler of handlers) handler(message);
    };
    await middleware['fn'](ctx, async () => {
      await action(ctx, emit);
    });
    return sent;
  } finally {
    process.send = originalSend;
    onSpy.mockRestore();
    removeSpy.mockRestore();
    for (const key of cronEnvKeys) {
      const value = previousEnv[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

interface CronContext {
  isAlive: () => boolean;
  isCurrentEpoch: () => boolean;
}

test('每次 isAlive 或 isCurrentEpoch 都通知父进程重置倒计时', async () => {
  const sent = await runCronChild(async (ctx) => {
    expect(ctx.cron.isAlive()).toBe(true);
    expect(ctx.cron.isCurrentEpoch()).toBe(true);
    ctx.cron.isAlive();
  });
  expect(sent.filter((message) => message === TELL_PARENT_RENEW)).toEqual([
    TELL_PARENT_RENEW,
    TELL_PARENT_RENEW,
    TELL_PARENT_RENEW,
  ]);
  expect(sent[0]).toBe(TELL_PARENT_INIT);
  expect(sent.at(-1)).toBe(TELL_PARENT_ENDED);
});

test('没有调用 isAlive 或 isCurrentEpoch 时不重置倒计时', async () => {
  const sent = await runCronChild(() => {});
  expect(sent).not.toContain(TELL_PARENT_RENEW);
});

test('isAlive 返回 false 时仍然重置倒计时', async () => {
  const sent = await runCronChild(async (ctx, emit) => {
    expect(ctx.cron.isAlive()).toBe(true);
    emit(TELL_CHILD_STOP);
    expect(ctx.cron.isAlive()).toBe(false);
    expect(ctx.cron.isCurrentEpoch()).toBe(true);
  });
  expect(sent.filter((message) => message === TELL_PARENT_RENEW)).toEqual([
    TELL_PARENT_RENEW,
    TELL_PARENT_RENEW,
    TELL_PARENT_RENEW,
  ]);
});

test('isCurrentEpoch 返回 false 时仍然重置倒计时', async () => {
  const sent = await runCronChild(
    async (ctx) => {
      expect(ctx.cron.isAlive()).toBe(true);
      expect(ctx.cron.isCurrentEpoch()).toBe(false);
    },
    { nextInMs: -1_000 },
  );
  expect(sent.filter((message) => message === TELL_PARENT_RENEW)).toEqual([
    TELL_PARENT_RENEW,
    TELL_PARENT_RENEW,
  ]);
});

test('传递对象', () => {
  const md = cron({
    minute: 2,
    hour: '*',
    args: ['-t', '10'],
  });
  expect(md['options']).toMatchInlineSnapshot(`
    {
      "args": [
        "-t",
        "10",
      ],
      "hour": "*",
      "minute": 2,
    }
  `);
});
