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

test('非法 maxOldSpaceSize 在 cron() 时拒绝', () => {
  expect(() => cron({ time: '* * * * *', child: { maxOldSpaceSize: 1.5 } })).toThrow(
    '定时任务 cron 的 maxOldSpaceSize 无效：1.5（必须是大于 0 的整数，单位 MiB）',
  );
});

test('非法百分比 maxOldSpaceSize 在 cron() 时拒绝', () => {
  expect(() => cron({ time: '* * * * *', child: { maxOldSpaceSize: '0%' } })).toThrow(
    '定时任务 cron 的 maxOldSpaceSize 无效：0%（百分比必须大于 0 且不超过 100，例如 20%）',
  );
});

test('非法 mallocArenaMax 在 cron() 时拒绝', () => {
  expect(() => cron({ time: '* * * * *', child: { mallocArenaMax: 0 } })).toThrow(
    "定时任务 cron 的 mallocArenaMax 无效：0（必须是大于 0 的整数，或 'system'）",
  );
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
    emitDisconnect: () => void,
  ) => void | Promise<void>,
  options?: {
    nextInMs?: number;
    /**
     * 模拟父进程断开后的 `process.send`：返回 false，并经 callback 回传
     * `ERR_IPC_CHANNEL_CLOSED`（真实 Node 行为；无 callback 时会变成 process `error`）。
     */
    closedChannelAfterInit?: boolean;
    /**
     * 收到 INIT 后不回 RESOLVE，改为触发 disconnect（握手未完成就断父进程）。
     */
    disconnectBeforeInit?: boolean;
  },
) {
  const sent: string[] = [];
  const handlers: Array<(message: string) => void> = [];
  const originalSend = process.send;
  const originalOn = process.on.bind(process);
  const originalRemove = process.removeListener.bind(process);
  const previousEnv = Object.fromEntries(
    cronEnvKeys.map((key) => [key, process.env[key]]),
  );

  let channelClosed = false;
  const closedError = Object.assign(new Error('Channel closed'), {
    code: 'ERR_IPC_CHANNEL_CLOSED',
  });
  const disconnectHandlers: Array<() => void> = [];
  process.send = ((
    message: string,
    sendHandleOrOptionsOrCallback?: unknown,
    optionsOrCallback?: unknown,
    maybeCallback?: unknown,
  ) => {
    sent.push(message);
    const callback =
      typeof sendHandleOrOptionsOrCallback === 'function'
        ? sendHandleOrOptionsOrCallback
        : typeof optionsOrCallback === 'function'
          ? optionsOrCallback
          : typeof maybeCallback === 'function'
            ? maybeCallback
            : undefined;
    if (message === TELL_PARENT_INIT) {
      queueMicrotask(() => {
        if (options?.disconnectBeforeInit) {
          channelClosed = true;
          for (const handler of [...disconnectHandlers]) handler();
          return;
        }
        for (const handler of handlers) handler(TELL_CHILD_RESOLVE);
      });
    }
    if (channelClosed) {
      if (typeof callback === 'function') {
        queueMicrotask(() => callback(closedError));
      } else {
        queueMicrotask(() => {
          process.emit('error', closedError);
        });
      }
      return false;
    }
    if (typeof callback === 'function') {
      queueMicrotask(() => callback(null));
    }
    return true;
  }) as NonNullable<typeof process.send>;
  const onSpy = vitest.spyOn(process, 'on').mockImplementation(((
    event: string,
    handler: (...args: unknown[]) => void,
  ) => {
    if (event === 'message') handlers.push(handler as (message: string) => void);
    else if (event === 'disconnect') disconnectHandlers.push(handler as () => void);
    else originalOn(event, handler);
    return process;
  }) as typeof process.on);
  const removeSpy = vitest.spyOn(process, 'removeListener').mockImplementation(((
    event: string,
    handler: (...args: unknown[]) => void,
  ) => {
    if (event === 'message') {
      const index = handlers.indexOf(handler as (message: string) => void);
      if (index >= 0) handlers.splice(index, 1);
    } else if (event === 'disconnect') {
      const index = disconnectHandlers.indexOf(handler as () => void);
      if (index >= 0) disconnectHandlers.splice(index, 1);
    } else {
      originalRemove(event, handler);
    }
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
    const emitDisconnect = () => {
      channelClosed = true;
      for (const handler of [...disconnectHandlers]) handler();
    };
    await middleware['fn'](ctx, async () => {
      if (options?.closedChannelAfterInit) emitDisconnect();
      await action(ctx, emit, emitDisconnect);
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

test('父进程断开后 isAlive 为 false，续期不会因 IPC 关闭而抛错', async () => {
  const errors: unknown[] = [];
  const onError = (err: unknown) => {
    errors.push(err);
  };
  process.on('error', onError);
  try {
    const sent = await runCronChild(async (ctx, _emit, emitDisconnect) => {
      expect(ctx.cron.isAlive()).toBe(true);
      emitDisconnect();
      expect(ctx.cron.isAlive()).toBe(false);
      expect(ctx.cron.isCurrentEpoch()).toBe(true);
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    expect(errors).toEqual([]);
    expect(sent.filter((message) => message === TELL_PARENT_RENEW)).toEqual([
      TELL_PARENT_RENEW,
      TELL_PARENT_RENEW,
      TELL_PARENT_RENEW,
    ]);
    expect(sent.at(-1)).toBe(TELL_PARENT_ENDED);
  } finally {
    process.off('error', onError);
  }
});

test('初始化后通道已关闭时续期与收尾仍安全', async () => {
  const errors: unknown[] = [];
  const onError = (err: unknown) => {
    errors.push(err);
  };
  process.on('error', onError);
  try {
    const sent = await runCronChild(
      async (ctx) => {
        expect(ctx.cron.isAlive()).toBe(false);
        ctx.cron.isAlive();
        await new Promise((resolve) => setTimeout(resolve, 20));
      },
      { closedChannelAfterInit: true },
    );
    expect(errors).toEqual([]);
    expect(sent[0]).toBe(TELL_PARENT_INIT);
    expect(
      sent.filter((message) => message === TELL_PARENT_RENEW).length,
    ).toBeGreaterThan(0);
    expect(sent.at(-1)).toBe(TELL_PARENT_ENDED);
  } finally {
    process.off('error', onError);
  }
});

test('握手完成前父进程断开时仍结束中间件且 isAlive 为 false', async () => {
  const sent = await runCronChild(
    async (ctx) => {
      expect(ctx.cron.isAlive()).toBe(false);
    },
    { disconnectBeforeInit: true },
  );
  expect(sent[0]).toBe(TELL_PARENT_INIT);
  expect(sent.at(-1)).toBe(TELL_PARENT_ENDED);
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
