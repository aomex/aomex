import { afterEach, expect, test, vitest } from 'vitest';
import { type ConsoleApp } from '@aomex/console';
import { Task } from '../../src/lib/task';
import { Cron } from '../../src/lib/cron';
import type { CronOptions, CronsOptions } from '../../src/lib/type';
import type { ChildProcess } from 'node:child_process';
import { join } from 'path';
import { tmpdir } from 'os';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { sleep } from '@aomex/internal-tools';
import { createTestConsoleLogger } from '../../../console/src/testing';
import {
  TELL_CHILD_STOP,
  TELL_PARENT_ENDED,
  TELL_PARENT_RENEW,
} from '../../src/lib/constant';

type WinResult = Awaited<ReturnType<Task['win']>>;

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

function attachLogger(cron: Cron) {
  const warn = vitest.spyOn(cron.logger, 'warn').mockImplementation(() => {});
  const error = vitest.spyOn(cron.logger, 'error').mockImplementation(() => {});
  return { warn, error };
}

test('抢槽抛错时把错误抛出', async () => {
  const cron = createCron({ commanders: '', command: 'foo:bar' });
  const { error } = attachLogger(cron);
  vitest.spyOn(cron.cache, 'setNX').mockRejectedValue(new Error('redis down'));
  const task = new Task(cron, 1, 2);
  await expect(task.consume()).rejects.toThrow('redis down');
  expect(error).not.toHaveBeenCalled();
  expect(task.child).toBeNull();
});

test('子进程 IPC 已断开时 sendToChild 用 callback 吞掉 Channel closed', async () => {
  const cron = createCron({ commanders: '', command: 'foo:bar' });
  const task = new Task(cron, 1, 2);
  const errors: unknown[] = [];
  let sendCalls = 0;
  let sawCallback = false;
  const child = {
    connected: true,
    send(message: string, callback?: (err: Error | null) => void) {
      sendCalls += 1;
      expect(message).toBe(TELL_CHILD_STOP);
      expect(typeof callback).toBe('function');
      sawCallback = true;
      const err = Object.assign(new Error('Channel closed'), {
        code: 'ERR_IPC_CHANNEL_CLOSED',
      });
      // 模拟 Node：有 callback 则进 callback，不 emit error
      queueMicrotask(() => callback!(err));
      return false;
    },
    emit(_event: string, err: Error) {
      errors.push(err);
      return false;
    },
  } as unknown as ChildProcess;
  task.child = child;
  task.sendToChild(TELL_CHILD_STOP);
  expect(sendCalls).toBe(1);
  expect(sawCallback).toBe(true);
  await sleep(20);
  expect(errors).toEqual([]);
});

test('续租抛错时写入警告，并继续探测', { timeout: 12_000 }, async () => {
  const cron = createCron({ commanders: '', command: 'foo:bar' });
  const { warn } = attachLogger(cron);
  const task = new Task(cron, 1, 2);
  // @ts-expect-error
  task.leaseCheckInterval = 30;
  vitest.spyOn(cron.cache, 'get').mockRejectedValue(new Error('redis down'));
  const release = task.ping('slot', 'token');
  await sleep(80);
  expect(warn.mock.calls.length).toBeGreaterThanOrEqual(2);
  expect(warn.mock.calls[0]![0]).toEqual(expect.any(Error));
  expect(warn.mock.calls[0]![1]).toBe('定时任务 foo:bar 维护竞态失败，稍后重试');
  await expect(release()).rejects.toThrow('redis down');
});

test('释放槽位时读取失败会抛错，原 token 仍占着槽', async () => {
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 1,
    waitingTimeout: 0,
  });
  const task = new Task(cron, 1, 2);
  const won = expectWon(await task.win());
  const get = cron.cache.get.bind(cron.cache);
  const del = vitest.spyOn(cron.cache, 'delete');
  let failed = false;
  vitest.spyOn(cron.cache, 'get').mockImplementation(async (key) => {
    if (!failed && key === won.slot) {
      failed = true;
      throw new Error('redis down');
    }
    return get(key);
  });

  await expect(task['releaseSlot'](won.slot, won.token)).rejects.toThrow('redis down');
  expect(del).not.toHaveBeenCalled();
  expect(await cron.cache.get(won.slot)).toBe(won.token);
  await expect(new Task(cron, 1, 2).win()).resolves.toBe('lose');
});

test('释放槽位时删除失败会抛错，原 token 仍占着槽', async () => {
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 1,
    waitingTimeout: 0,
  });
  const task = new Task(cron, 1, 2);
  const won = expectWon(await task.win());
  vitest.spyOn(cron.cache, 'delete').mockRejectedValue(new Error('redis down'));

  await expect(task['releaseSlot'](won.slot, won.token)).rejects.toThrow('redis down');
  expect(await cron.cache.get(won.slot)).toBe(won.token);
  await expect(new Task(cron, 1, 2).win()).resolves.toBe('lose');
});

test('本轮结束时释放槽位失败会抛错，下一轮抢不到槽', { timeout: 12_000 }, async () => {
  const file = join(tmpdir(), `cron-release-${Date.now()}-${Math.random()}.mjs`);
  writeFileSync(file, 'process.exit(0);\n');
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 1,
    waitingTimeout: 0,
  });
  const task = new Task(cron, Date.now(), Date.now() + 60_000);
  // @ts-expect-error
  task.filePath = file;
  // @ts-expect-error
  task.execArgv = ['--no-warnings'];
  // 跳过结束后的 waitingTimeout+5s 占槽，让释放立刻发生
  vitest.spyOn(cron, 'getWaitingTimeout').mockReturnValue(-5_000);
  const del = vitest
    .spyOn(cron.cache, 'delete')
    .mockRejectedValue(new Error('redis down'));

  await expect(task.consume()).rejects.toThrow('redis down');
  expect(del).toHaveBeenCalled();
  expect(await cron.cache.get(`${task.concurrentKey}|slot:0`)).toEqual(
    expect.any(String),
  );
  await expect(new Task(cron, Date.now(), Date.now() + 60_000).win()).resolves.toBe(
    'lose',
  );
});

test('抢到槽后已到退出点且释放失败时抛错，槽位仍在', async () => {
  const now = Date.now();
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 1,
    waitingTimeout: 0,
  });
  const task = new Task(cron, now, now + 3_600_000);
  const realDeadline = task['getStuckDeadline'].bind(task);
  let tookSlot = false;
  const setNX = cron.cache.setNX.bind(cron.cache);
  vitest.spyOn(cron.cache, 'setNX').mockImplementation(async (key, value, duration) => {
    const ok = await setNX(key, value, duration);
    if (ok) tookSlot = true;
    return ok;
  });
  vitest
    .spyOn(task as unknown as { getStuckDeadline(): number }, 'getStuckDeadline')
    .mockImplementation(() => (tookSlot ? -1 : realDeadline()));
  vitest.spyOn(cron.cache, 'delete').mockRejectedValue(new Error('redis down'));

  await expect(task.win()).rejects.toThrow('redis down');
  expect(tookSlot).toBe(true);
  expect(await cron.cache.get(`${task.concurrentKey}|slot:0`)).toEqual(
    expect.any(String),
  );
  await expect(new Task(cron, now, now + 3_600_000).win()).resolves.toBe('lose');
});

function expectWon(result: WinResult): Extract<WinResult, { slot: string }> {
  expect(result).not.toBe('lose');
  expect(result).toEqual(
    expect.objectContaining({
      slot: expect.any(String),
      token: expect.any(String),
    }),
  );
  return result as Extract<WinResult, { slot: string }>;
}

function armIdleChild(task: Task) {
  const file = join(tmpdir(), `cron-task-${Date.now()}-${Math.random()}.mjs`);
  writeFileSync(
    file,
    `
    await new Promise((resolve) => {
      setTimeout(resolve, 600_000);
    });
    `,
  );
  // @ts-expect-error
  task.filePath = file;
  // @ts-expect-error
  task.execArgv = ['--no-warnings'];
}

function spyStopAndKill(child: NonNullable<Task['child']>) {
  const messages: string[] = [];
  let stoppedAt = 0;
  let killedAt = 0;
  const send = child.send.bind(child);
  child.send = ((message: string, ...args: any[]) => {
    messages.push(message);
    if (message === TELL_CHILD_STOP) stoppedAt = Date.now();
    return send(message, ...args);
  }) as typeof child.send;
  const kill = child.kill.bind(child);
  child.kill = ((signal?: NodeJS.Signals | number) => {
    killedAt = Date.now();
    return kill(signal);
  }) as typeof child.kill;
  return {
    messages,
    get stoppedAt() {
      return stoppedAt;
    },
    get killedAt() {
      return killedAt;
    },
  };
}

async function waitFor(ready: () => boolean, timeoutMs: number) {
  const deadline = Date.now() + timeoutMs;
  while (!ready()) {
    if (Date.now() >= deadline) return false;
    await sleep(50);
  }
  return true;
}

function expectKilledAboutOneSecondAfterStop(stoppedAt: number, killedAt: number) {
  const delay = killedAt - stoppedAt;
  expect(delay).toBeGreaterThanOrEqual(900);
  expect(delay).toBeLessThan(2_500);
}

test('并发达上限', { timeout: 10_000 }, async () => {
  const cron = createCron({
    commanders: '',
    command: '',
    concurrent: 4,
    waitingTimeout: 0,
  });
  const task1 = new Task(cron, 10000, 20000);
  const task2 = new Task(cron, 20000, 30000);
  expectWon(await task1.win());
  expectWon(await task1.win());
  expectWon(await task1.win());
  expectWon(await task2.win());
  await expect(task2.win()).resolves.toBe('lose');
  await expect(task1.win()).resolves.toBe('lose');
});

test('任务结束后可补充排队中的任务', { timeout: 30_000 }, async () => {
  const waitingTimeout = 3_000;
  const cron = createCron({
    commanders: '',
    command: '',
    concurrent: 2,
    waitingTimeout,
  });

  const task1 = new Task(cron, 10_000, 20_000);
  const task2 = new Task(cron, 10_000, 20_000);
  const task3 = new Task(cron, 10_000, 20_000);
  const task4 = new Task(cron, 10_000, 20_000);
  const won1 = expectWon(await task1.win());
  expectWon(await task2.win());
  const pong = task1.ping(won1.slot, won1.token);
  // ping() 在 waitingTimeout+5s 内仍占槽；等锁定期过后再释放，空位才能被新任务抢走
  await sleep(waitingTimeout + 5_000);
  await pong();
  expectWon(await task3.win());
  await expect(task4.win()).resolves.toBe('lose');
  await expect(task1.win()).resolves.toBe('lose');
});

test('任务结束后，如果还在排队期间，则仍占用名额', { timeout: 20_000 }, async () => {
  const cron = createCron({
    commanders: '',
    command: '',
    concurrent: 2,
    waitingTimeout: 3_000,
  });

  const task1 = new Task(cron, 10_000, 20_000);
  const task2 = new Task(cron, 10_000, 20_000);
  const task3 = new Task(cron, 10_000, 20_000);
  const task4 = new Task(cron, 10_000, 20_000);
  const won1 = expectWon(await task1.win());
  expectWon(await task2.win());
  const pong = task1.ping(won1.slot, won1.token);
  const result = task3.win();
  await pong();
  await expect(result).resolves.toBe('lose');
  await sleep(2_000);
  expectWon(await task4.win());
  await expect(task1.win()).resolves.toBe('lose');
});

test('排队中的任务超时后被放弃', { timeout: 10_000 }, async () => {
  const cron = createCron({
    commanders: '',
    command: '',
    concurrent: 1,
    waitingTimeout: 4_000,
  });

  const task1 = new Task(cron, 10000, 20000);
  const task2 = new Task(cron, 20000, 30000);

  const won1 = expectWon(await task1.win());
  const result = task2.win();
  const pong = task1.ping(won1.slot, won1.token);
  await sleep(4_500);
  await pong();
  await expect(result).resolves.toBe('lose');
});

test('优先级延迟会错过排队时间', { timeout: 10_000 }, async () => {
  const crontab: Cron[] = [];
  const cron = createCron({
    commanders: '',
    command: '',
    concurrent: 1,
    waitingTimeout: 800,
    crontab,
  });
  crontab.push(cron);

  const holder = new Task(cron, 10_000, 20_000);
  const waiter = new Task(cron, 10_000, 20_000);
  const won = expectWon(await holder.win());

  // 20 个已获胜任务 → 1000ms 优先级延迟，长于 800ms 等待预算。
  // 延迟结束后名额已空出，但排队时间已经错过。
  for (let i = 0; i < 20; ++i) {
    cron['_tasks'].add({ pid: String(i + 1) } as Task);
  }
  const result = waiter.win();
  await sleep(1_200);
  await cron.cache.delete(won.slot);
  await expect(result).resolves.toBe('lose');
});

test('排队中的任务在遇到cron:stop后需放弃排队', { timeout: 10_000 }, async () => {
  const cron = createCron({
    commanders: '',
    command: '',
    concurrent: 1,
    waitingTimeout: 40_000,
  });

  const task1 = new Task(cron, 10000, 20000);
  const task2 = new Task(cron, 20000, 30000);

  expectWon(await task1.win());
  const result = task2.win();
  await sleep(2000);
  cron.stop();
  await expect(result).resolves.toBe('lose');
});

test('无限并发', { timeout: 15_000 }, async () => {
  const cron = createCron({
    commanders: '',
    command: '',
    concurrent: Infinity,
  });
  const task = new Task(cron, 1, 2);
  const total = 100;
  const result = await Promise.all(new Array(total).fill('').map(() => task.win()));
  expect(result.every((item) => item !== 'lose')).toBeTruthy();
  expect(new Set(result.map((item) => (item === 'lose' ? '' : item.slot))).size).toBe(
    total,
  );
});

test('只释放属于自己的slot', { timeout: 10_000 }, async () => {
  const cron = createCron({
    commanders: '',
    command: '',
    concurrent: 1,
    waitingTimeout: 0,
  });
  const task1 = new Task(cron, 10_000, 20_000);
  const task2 = new Task(cron, 10_000, 20_000);

  const won1 = expectWon(await task1.win());
  const pong1 = task1.ping(won1.slot, won1.token);

  // 模拟租约被别人抢走
  await cron.cache.set(won1.slot, 'other-token', 900_000);
  await pong1();

  // 别人的 token 不应被 pong 删掉，因此仍然占着名额
  await expect(task2.win()).resolves.toBe('lose');
  expect(await cron.cache.get(won1.slot)).toBe('other-token');
});

test('slot被抢后先通知子进程停止，约1秒后强制结束', { timeout: 90_000 }, async () => {
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 1,
    waitingTimeout: 0,
  });
  const task = new Task(cron, 1, 2);
  armIdleChild(task);

  const won = expectWon(await task.win());
  const pong = task.ping(won.slot, won.token);
  const running = task.runChildProcess();

  await sleep(200);
  expect(task.child).not.toBeNull();
  const watch = spyStopAndKill(task.child!);

  await cron.cache.set(won.slot, 'stolen-token', 900_000);

  // ping 默认 60s 探测一次；再留出 STOP 后 1s 再 kill 与调度抖动
  expect(await waitFor(() => watch.killedAt > 0, 75_000)).toBe(true);
  expect(watch.messages).toContain(TELL_CHILD_STOP);
  expect(watch.stoppedAt).toBeGreaterThan(0);
  expectKilledAboutOneSecondAfterStop(watch.stoppedAt, watch.killedAt);
  expect(await cron.cache.get(won.slot)).toBe('stolen-token');

  await running;
  await pong();
  expect(task.child).toBeNull();
  expect(await cron.cache.get(won.slot)).toBe('stolen-token');
});

test('租约过期后不再抢回槽位', { timeout: 90_000 }, async () => {
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 1,
    waitingTimeout: 0,
  });
  const task = new Task(cron, 1, 2);
  armIdleChild(task);

  const won = expectWon(await task.win());
  const pong = task.ping(won.slot, won.token);
  const running = task.runChildProcess();

  await sleep(200);
  expect(task.child).not.toBeNull();
  const watch = spyStopAndKill(task.child!);

  await cron.cache.delete(won.slot);

  expect(await waitFor(() => watch.killedAt > 0, 75_000)).toBe(true);
  expect(watch.messages).toContain(TELL_CHILD_STOP);
  expectKilledAboutOneSecondAfterStop(watch.stoppedAt, watch.killedAt);
  // 探测到空槽时不得 setNX 写回，否则会变成最多 20 分钟的孤儿锁
  expect(await cron.cache.get(won.slot)).toBeNull();

  const task2 = new Task(cron, 1, 2);
  const won2 = expectWon(await task2.win());
  expect(won2.slot).toBe(won.slot);

  await running;
  await pong();
  expect(task.child).toBeNull();
  expect(await cron.cache.get(won.slot)).toBe(won2.token);
});

test('子进程上报结束后超时未退出则警告并强制终止', { timeout: 12_000 }, async () => {
  const file = join(tmpdir(), `cron-zombie-${Date.now()}-${Math.random()}.mjs`);
  writeFileSync(
    file,
    `
    process.send(${JSON.stringify(TELL_PARENT_ENDED)});
    // 不可用未结算的 top-level await：Node 会以 code 13 退出
    setInterval(() => {}, 60_000);
    `,
  );

  const cron = createCron({ commanders: '', command: 'foo:bar' });
  const task = new Task(cron, 1, 2);
  // @ts-expect-error
  task.filePath = file;
  // @ts-expect-error
  task.execArgv = ['--no-warnings'];
  // @ts-expect-error
  task.forceKillTimeout = 200;

  const { warn } = attachLogger(cron);
  await task.runChildProcess();

  expect(warn).toHaveBeenCalledTimes(1);
  const message = warn.mock.calls[0]![0] as string;
  expect(message).toContain('定时任务 foo:bar 没有正常退出，已强制终止');
  expect(message).not.toContain('pid');
  expect(task.child).toBeNull();
});

// Windows 上 child_process.kill('SIGTERM') 直接终止进程，process.on('SIGTERM') 拦不住。
test.skipIf(process.platform === 'win32')(
  '上报结束后忽略 SIGTERM 时仍被 SIGKILL',
  { timeout: 12_000 },
  async () => {
    const cron = createCron({ commanders: '', command: 'foo:bar' });
    const task = new Task(cron, 1, 2);
    prepareHangTask(
      task,
      writeHangScript(`
      process.on('SIGTERM', () => {});
      process.send(${JSON.stringify(TELL_PARENT_ENDED)});
    `),
      { grace: 400 },
    );
    // @ts-expect-error
    task.forceKillTimeout = 300;

    const { warn } = attachLogger(cron);
    const started = Date.now();
    await task.runChildProcess();
    const elapsed = Date.now() - started;
    // SIGTERM 在 300ms，忽略后应活到 700ms 的 SIGKILL
    expect(elapsed).toBeGreaterThanOrEqual(650);
    expect(elapsed).toBeLessThan(2_500);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]![0])).toContain('没有正常退出');
    expect(task.child).toBeNull();
  },
);

function writeHangScript(prelude = '') {
  const file = join(tmpdir(), `cron-hang-${Date.now()}-${Math.random()}.mjs`);
  writeFileSync(file, `${prelude}\nsetInterval(() => {}, 60_000);\n`);
  return file;
}

function prepareHangTask(
  task: Task,
  file: string,
  limits: { min?: number; lead?: number; grace?: number },
) {
  // @ts-expect-error
  task.filePath = file;
  // @ts-expect-error
  task.execArgv = ['--no-warnings'];
  if (limits.min !== undefined) {
    // @ts-expect-error
    task.cron.minStuckTimeout = limits.min;
  }
  if (limits.lead !== undefined) {
    // @ts-expect-error
    task.stuckExitLead = limits.lead;
  }
  if (limits.grace !== undefined) {
    // @ts-expect-error
    task.stuckKillGrace = limits.grace;
  }
}

test('间隔小于 20 分钟时，从启动起算满 20 分钟才到退出点', () => {
  const cron = createCron({ commanders: '', command: 'foo:bar' });
  const now = 1_700_000_000_000;
  const task = new Task(cron, now, now + 19 * 60_000);
  expect(task['getStuckDeadline']()).toBe(1_200_000);
});

test('槽位租约固定为 20 分钟，不跟随卡住超时', { timeout: 10_000 }, async () => {
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    stuckTimeout: '5s',
    waitingTimeout: 0,
  });
  // @ts-expect-error
  cron.minStuckTimeout = 90_000;
  const setNX = vitest.spyOn(cron.cache, 'setNX');
  const expire = vitest.spyOn(cron.cache, 'expire');
  const task = new Task(cron, Date.now(), Date.now() + 60_000);
  // @ts-expect-error
  task.leaseCheckInterval = 20;
  const won = expectWon(await task.win());
  expect(setNX).toHaveBeenCalledWith(won.slot, won.token, 1_200_000);
  const release = task.ping(won.slot, won.token);
  await sleep(50);
  expect(expire).toHaveBeenCalledWith(won.slot, 1_200_000);
  await release();
});

test('间隔达到 20 分钟时，退出点在下次触发前 10 秒', () => {
  const now = 1_700_000_000_000;
  vitest.useFakeTimers();
  vitest.setSystemTime(now);
  try {
    const cron = createCron({ commanders: '', command: 'foo:bar' });
    for (const interval of [1_200_000, 1_800_000, 3_600_000]) {
      const task = new Task(cron, now, now + interval);
      expect(task['getStuckDeadline']()).toBe(interval - 10_000);
    }
  } finally {
    vitest.useRealTimers();
  }
});

test('已经晚于下次触发前 10 秒时，退出时限为负', () => {
  const now = 1_700_000_000_000;
  vitest.useFakeTimers();
  vitest.setSystemTime(now);
  try {
    const cron = createCron({ commanders: '', command: 'foo:bar' });
    const task = new Task(cron, now - 3_600_000, now - 1_000);
    expect(task['getStuckDeadline']()).toBe(-11_000);
  } finally {
    vitest.useRealTimers();
  }
});

test('退出时限刚好为 0 时放弃本轮且不占槽', async () => {
  const now = 1_700_000_000_000;
  vitest.useFakeTimers();
  vitest.setSystemTime(now);
  try {
    const cron = createCron({ commanders: '', command: 'foo:bar', waitingTimeout: '1h' });
    const next = now + 10_000;
    const task = new Task(cron, next - 3_600_000, next);
    expect(task['getStuckDeadline']()).toBe(0);
    await expect(task.win()).resolves.toBe('lose');
    expect(await cron.cache.get(`${task.concurrentKey}|slot:0`)).toBeNull();
  } finally {
    vitest.useRealTimers();
  }
});

test('已经进入下次触发前 10 秒时不启动，也不占槽', async () => {
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    waitingTimeout: '1h',
  });
  const now = Date.now();
  const task = new Task(cron, now - 3_600_000, now - 1_000);
  expect(task['getStuckDeadline']()).toBeLessThanOrEqual(-11_000);
  const run = vitest.spyOn(task, 'runChildProcess');
  await task.consume();
  expect(run).not.toHaveBeenCalled();
  expect(task.child).toBeNull();
  expect(await cron.cache.get(`${task.concurrentKey}|slot:0`)).toBeNull();
});

test('抢到槽时已经进入提前退出窗口则立刻释放', async () => {
  const now = Date.now();
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    waitingTimeout: 0,
  });
  const task = new Task(cron, now, now + 3_600_000);
  const realDeadline = task['getStuckDeadline'].bind(task);
  let tookSlot = false;
  const setNX = cron.cache.setNX.bind(cron.cache);
  const setNXSpy = vitest
    .spyOn(cron.cache, 'setNX')
    .mockImplementation(async (key, value, duration) => {
      const ok = await setNX(key, value, duration);
      if (ok) tookSlot = true;
      return ok;
    });
  const deadline = vitest
    .spyOn(task as unknown as { getStuckDeadline(): number }, 'getStuckDeadline')
    .mockImplementation(() => (tookSlot ? -1 : realDeadline()));
  try {
    await expect(task.win()).resolves.toBe('lose');
    expect(tookSlot).toBe(true);
    expect(await cron.cache.get(`${task.concurrentKey}|slot:0`)).toBeNull();
  } finally {
    deadline.mockRestore();
    setNXSpy.mockRestore();
  }
});

test('显式 stuckTimeout 时，即使已过提前量仍会抢槽', async () => {
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    stuckTimeout: '5s',
    waitingTimeout: 0,
  });
  const now = Date.now();
  const task = new Task(cron, now - 3_600_000, now - 1_000);
  expect(task['getStuckDeadline']()).toBe(5_000);
  const won = expectWon(await task.win());
  expect(await cron.cache.get(won.slot)).toBe(won.token);
});

test('设置了 stuckTimeout 时按该时长计算，不再看间隔', () => {
  const now = 1_700_000_000_000;
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    stuckTimeout: '5s',
  });
  const task = new Task(cron, now, now + 3_600_000);
  expect(task['getStuckDeadline']()).toBe(5_000);
});

test('显式 stuckTimeout 在 concurrent 大于 1 时仍然生效', () => {
  const now = 1_700_000_000_000;
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 2,
    stuckTimeout: 8_000,
  });
  const task = new Task(cron, now, now + 60_000);
  expect(task['getStuckDeadline']()).toBe(8_000);
});

test('卡住超时不看 concurrent', () => {
  const now = 1_700_000_000_000;
  vitest.useFakeTimers();
  vitest.setSystemTime(now);
  try {
    for (const concurrent of [2, 'infinity'] as const) {
      const cron = createCron({ commanders: '', command: 'foo:bar', concurrent });
      const short = new Task(cron, now, now + 19 * 60_000);
      expect(short['getStuckDeadline']()).toBe(1_200_000);
      const long = new Task(cron, now, now + 3_600_000);
      expect(long['getStuckDeadline']()).toBe(3_600_000 - 10_000);
    }
  } finally {
    vitest.useRealTimers();
  }
});

test('已到期的等待在下一拍执行', async () => {
  vitest.useFakeTimers();
  try {
    const task = new Task(createCron({ commanders: '', command: 'foo:bar' }), 1, 2);
    let fired = 0;
    task['scheduleAt'](Date.now() - 5, () => {
      fired += 1;
    });
    await vitest.advanceTimersByTimeAsync(0);
    expect(fired).toBe(1);
  } finally {
    vitest.useRealTimers();
  }
});

test('超过 15 分钟的等待会再排一拍，到点才执行', async () => {
  vitest.useFakeTimers();
  try {
    const task = new Task(createCron({ commanders: '', command: 'foo:bar' }), 1, 2);
    let fired = false;
    task['scheduleAt'](Date.now() + 1_000_000, () => {
      fired = true;
    });
    await vitest.advanceTimersByTimeAsync(0);
    await vitest.advanceTimersByTimeAsync(900_000);
    expect(fired).toBe(false);
    await vitest.advanceTimersByTimeAsync(100_000);
    expect(fired).toBe(true);
  } finally {
    vitest.useRealTimers();
  }
});

test('切片之后取消不再执行', async () => {
  vitest.useFakeTimers();
  try {
    const task = new Task(createCron({ commanders: '', command: 'foo:bar' }), 1, 2);
    let fired = false;
    const cancel = task['scheduleAt'](Date.now() + 1_000_000, () => {
      fired = true;
    });
    await vitest.advanceTimersByTimeAsync(0);
    await vitest.advanceTimersByTimeAsync(900_000);
    cancel();
    await vitest.advanceTimersByTimeAsync(100_000);
    expect(fired).toBe(false);
  } finally {
    vitest.useRealTimers();
  }
});

test('子进程已退出时强制终止的 kill 抛错会被忽略', async () => {
  vitest.useFakeTimers();
  try {
    const task = new Task(createCron({ commanders: '', command: 'foo:bar' }), 1, 2);
    let killed = 0;
    const child = {
      exitCode: null,
      signalCode: null,
      kill() {
        killed += 1;
        throw new Error('ESRCH');
      },
    };
    task['armKillDeadline'](child as never, 20, () => {});
    await vitest.advanceTimersByTimeAsync(0);
    await vitest.advanceTimersByTimeAsync(20);
    expect(killed).toBe(2);
  } finally {
    vitest.useRealTimers();
  }
});

test(
  'cron() 设置 stuckTimeout 后按该时长终止卡住的任务',
  { timeout: 12_000 },
  async () => {
    const cron = createCron({
      commanders: '',
      command: 'foo:bar',
      stuckTimeout: 400,
    });
    const task = new Task(cron, 1, 2);
    prepareHangTask(task, writeHangScript(), { grace: 50 });
    const { warn } = attachLogger(cron);
    const started = Date.now();
    await task.runChildProcess();
    const elapsed = Date.now() - started;
    expect(elapsed).toBeGreaterThanOrEqual(300);
    expect(elapsed).toBeLessThan(2_000);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]![0]).toContain('卡住超过');
  },
);

test('短间隔任务卡住时按最短时限警告并终止', { timeout: 12_000 }, async () => {
  const cron = createCron({ commanders: '', command: 'foo:bar' });
  const task = new Task(cron, 1, 2);
  prepareHangTask(task, writeHangScript(), { min: 400, grace: 50 });
  const { warn } = attachLogger(cron);
  const started = Date.now();
  await task.runChildProcess();
  const elapsed = Date.now() - started;
  expect(elapsed).toBeGreaterThanOrEqual(300);
  expect(elapsed).toBeLessThan(2_000);
  expect(warn).toHaveBeenCalledTimes(1);
  const message = warn.mock.calls[0]![0] as string;
  expect(message).toContain('卡住超过 400ms');
  expect(message).toContain('foo:bar');
  expect(message).not.toMatch(/pid[：:]\d+/);
  expect(task.child).toBeNull();
});

// Windows 上 child_process.kill('SIGTERM') 直接终止进程，process.on('SIGTERM') 拦不住。
test.skipIf(process.platform === 'win32')(
  '短间隔任务忽略 SIGTERM 时仍在退出点被 SIGKILL',
  { timeout: 12_000 },
  async () => {
    const cron = createCron({ commanders: '', command: 'foo:bar' });
    const task = new Task(cron, 1, 2);
    prepareHangTask(task, writeHangScript(`process.on('SIGTERM', () => {});`), {
      min: 500,
      grace: 250,
    });
    const { warn } = attachLogger(cron);
    const started = Date.now();
    await task.runChildProcess();
    const elapsed = Date.now() - started;
    // SIGTERM 在 250ms，进程忽略后应活到 500ms 的 SIGKILL
    expect(elapsed).toBeGreaterThanOrEqual(450);
    expect(elapsed).toBeLessThan(2_000);
    expect(warn).toHaveBeenCalledTimes(1);
  },
);

test('间隔超过最短时限时，在下次触发前提前退出', { timeout: 12_000 }, async () => {
  const started = Date.now();
  const cron = createCron({ commanders: '', command: 'foo:bar' });
  const task = new Task(cron, started, started + 20_000);
  prepareHangTask(task, writeHangScript(), { min: 5_000, lead: 19_600, grace: 50 });
  const { warn } = attachLogger(cron);
  await task.runChildProcess();
  const elapsed = Date.now() - started;
  expect(elapsed).toBeGreaterThanOrEqual(300);
  expect(elapsed).toBeLessThan(1_500);
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn.mock.calls[0]![0]).toContain('卡住超过');
});

test('续期会推迟原退出点，并按新的时限终止', { timeout: 12_000 }, async () => {
  const started = Date.now();
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    stuckTimeout: 2_000,
  });
  const task = new Task(cron, started, started + 60_000);
  prepareHangTask(
    task,
    writeHangScript(
      `setTimeout(() => process.send(${JSON.stringify(TELL_PARENT_RENEW)}), 800);`,
    ),
    { grace: 40 },
  );
  const { warn } = attachLogger(cron);
  const runningStarted = Date.now();
  await task.runChildProcess();
  const elapsed = Date.now() - runningStarted;
  expect(elapsed).toBeGreaterThanOrEqual(2_500);
  expect(elapsed).toBeLessThan(4_500);
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn.mock.calls[0]![0]).toContain('卡住超过');
});

test('concurrent 大于 1 时续期同样推迟退出点', { timeout: 12_000 }, async () => {
  const cron = createCron({ commanders: '', command: 'foo:bar', concurrent: 2 });
  const task = new Task(cron, 1, 2);
  prepareHangTask(
    task,
    writeHangScript(
      `setTimeout(() => process.send(${JSON.stringify(TELL_PARENT_RENEW)}), 800);`,
    ),
    { min: 1_500, grace: 40 },
  );
  const { warn } = attachLogger(cron);
  const started = Date.now();
  await task.runChildProcess();
  const elapsed = Date.now() - started;
  expect(elapsed).toBeGreaterThanOrEqual(2_000);
  expect(elapsed).toBeLessThan(4_000);
  expect(warn).toHaveBeenCalledTimes(1);
});

test('续期按完整卡住时限重算，跨过下次触发仍占槽', { timeout: 12_000 }, async () => {
  const started = Date.now();
  const nextTimestamp = started + 3_000;
  const cron = createCron({
    commanders: '',
    command: 'foo:bar',
    concurrent: 1,
    waitingTimeout: 0,
  });
  const task = new Task(cron, started - 5_000, nextTimestamp);
  // 间隔 8s ≥ 最小卡住时限，自然退出点约在触发前 400ms。
  // 300ms 续期改成完整 4.5s，因此会活过触发点；3.2s 的再次续期发生在触发点之后。
  prepareHangTask(
    task,
    writeHangScript(
      [
        `setTimeout(() => process.send(${JSON.stringify(TELL_PARENT_RENEW)}), 300);`,
        `setTimeout(() => process.send(${JSON.stringify(TELL_PARENT_RENEW)}), 3_200);`,
      ].join('\n'),
    ),
    { min: 4_500, lead: 400, grace: 40 },
  );

  const arms: { at: number; timeout: number }[] = [];
  const arm = task['armStuckDeadline'].bind(task);
  vitest
    .spyOn(
      task as unknown as {
        armStuckDeadline(child: ChildProcess, timeout: number): () => void;
      },
      'armStuckDeadline',
    )
    .mockImplementation((child, timeout) => {
      arms.push({ at: Date.now(), timeout });
      return arm(child, timeout);
    });

  const won = expectWon(await task.win());
  const running = task.runChildProcess();
  try {
    expect(
      await waitFor(() => Date.now() > nextTimestamp && task.child !== null, 6_000),
    ).toBe(true);
    expect(task.child!.exitCode).toBeNull();
    expect(await cron.cache.get(won.slot)).toBe(won.token);
    await expect(new Task(cron, Date.now(), Date.now() + 60_000).win()).resolves.toBe(
      'lose',
    );

    expect(await waitFor(() => arms.some((item) => item.at > nextTimestamp), 6_000)).toBe(
      true,
    );
    expect(task.child).not.toBeNull();
    expect(task.child!.exitCode).toBeNull();
    expect(await cron.cache.get(won.slot)).toBe(won.token);
    expect(arms[0]!.timeout).toBeLessThan(cron.stuckTimeout);
    expect(arms.slice(1).length).toBeGreaterThan(0);
    for (const item of arms.slice(1)) {
      expect(item.timeout).toBe(cron.stuckTimeout);
    }
  } finally {
    try {
      task.child?.kill('SIGKILL');
    } catch {
      // 进程已退出
    }
    await running;
  }
});

test('concurrent 大于 1 时卡住也会按最短时限终止', { timeout: 12_000 }, async () => {
  const cron = createCron({ commanders: '', command: 'foo:bar', concurrent: 'infinity' });
  const task = new Task(cron, 1, 2);
  prepareHangTask(task, writeHangScript(), { min: 400, grace: 50 });
  const { warn } = attachLogger(cron);
  const started = Date.now();
  await task.runChildProcess();
  const elapsed = Date.now() - started;
  expect(elapsed).toBeGreaterThanOrEqual(300);
  expect(elapsed).toBeLessThan(2_000);
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn.mock.calls[0]![0]).toContain('卡住超过');
});

test('执行时记录pid', { timeout: 12_000 }, async () => {
  const file = join(tmpdir(), 'bin_' + Date.now() + Math.random() + '.mjs');
  writeFileSync(
    file,
    `
    await new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });
    `,
  );

  const cron = createCron({ commanders: '', command: 'foo:bar' });
  const task = new Task(cron, 1, 2);
  cron['_tasks'].add(task);
  // @ts-expect-error
  task.filePath = file;
  // @ts-expect-error
  task.execArgv = ['--no-warnings'];
  const promise = task.runChildProcess();
  expect(task.pid).toMatch(/\d+/);
  expect(cron.getPIDs()).toHaveLength(1);
  expect(cron.getPIDs().every((pid) => /^\d+$/.test(pid)));

  await promise;
  expect(cron.getPIDs()).toHaveLength(0);
});

const originalExecArgv = [...process.execArgv];
let execArgvCaseDir = '';

afterEach(() => {
  process.execArgv = [...originalExecArgv];
  if (execArgvCaseDir) {
    rmSync(execArgvCaseDir, { recursive: true, force: true });
    execArgvCaseDir = '';
  }
});

test('execArgv 原样继承 process.execArgv，不额外注入 --config-file', () => {
  process.execArgv = ['--no-warnings', '--config-file'];
  const task = new Task(createCron({ commanders: '', command: '' }), 1, 2);
  expect(task['execArgv']).toEqual(['--no-warnings', '--config-file']);
  expect(task['execArgv']).not.toBe(process.execArgv);
});

test(
  'runChildProcess 把调度进程的 execArgv 传给子进程',
  { timeout: 12_000 },
  async () => {
    execArgvCaseDir = mkdtempSync(join(tmpdir(), 'aomex-cron-execargv-'));
    const outFile = join(execArgvCaseDir, 'execargv.json');
    const script = join(execArgvCaseDir, 'child.mjs');
    writeFileSync(
      script,
      `
    import { writeFileSync } from 'node:fs';
    writeFileSync(${JSON.stringify(outFile)}, JSON.stringify(process.execArgv));
    `,
    );
    process.execArgv = ['--no-warnings'];

    const cron = createCron({ commanders: '', command: 'foo:bar' });
    const task = new Task(cron, 1, 2);
    expect(task['execArgv']).toEqual(['--no-warnings']);
    // @ts-expect-error
    task.filePath = script;

    await task.runChildProcess();
    expect(JSON.parse(readFileSync(outFile, 'utf8'))).toEqual(['--no-warnings']);
  },
);
