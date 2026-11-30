import { afterEach, expect, test, vitest } from 'vitest';
import { Task } from '../../src/lib/task';
import { Cron } from '../../src/lib/cron';
import type { CronOptions, CronsOptions } from '../../src/lib/type';
import { join } from 'path';
import { tmpdir } from 'os';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { sleep } from '@aomex/internal-tools';
import { TELL_CHILD_STOP } from '../../src/lib/constant';

type WinResult = Awaited<ReturnType<Task['win']>>;

function createCron(
  options: CronOptions &
    Omit<CronsOptions, 'port' | 'commanders'> & {
      command: string;
      crontab?: Cron[];
      commanders?: CronsOptions['commanders'];
      port?: number;
    },
) {
  const { crontab = [], commanders = '', port = 0, ...rest } = options;
  return new Cron({ ...rest, commanders, port, crontab });
}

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

const originalCwd = process.cwd();
const originalExecArgv = [...process.execArgv];
let configFileCaseDir = '';
let hasDefaultConfigFileSpy: ReturnType<typeof vitest.spyOn> | null = null;

afterEach(() => {
  hasDefaultConfigFileSpy?.mockRestore();
  hasDefaultConfigFileSpy = null;
  if (process.cwd() !== originalCwd) {
    process.chdir(originalCwd);
  }
  process.execArgv = [...originalExecArgv];
  if (configFileCaseDir) {
    rmSync(configFileCaseDir, { recursive: true, force: true });
    configFileCaseDir = '';
  }
});

function mockDefaultConfigFileExists(exists: boolean) {
  hasDefaultConfigFileSpy = vitest
    .spyOn(Task.prototype, 'hasDefaultConfigFile')
    .mockReturnValue(exists);
}

test('cwd 有 node.config.json 时给子进程补 --config-file=<文件名>', () => {
  mockDefaultConfigFileExists(true);
  process.execArgv = [];
  const task = new Task(createCron({ commanders: '', command: '' }), 1, 2);
  expect(task['execArgv']).toEqual(['--config-file=node.config.json']);
});

test('cwd 无 node.config.json 时不注入 --config-file', () => {
  mockDefaultConfigFileExists(false);
  process.execArgv = ['--no-warnings'];
  const task = new Task(createCron({ commanders: '', command: '' }), 1, 2);
  expect(task['execArgv']).toEqual(['--no-warnings']);
});

test.each([['--config-file'], ['--config-file=./node.config.json']] as const)(
  '已有 %s 时不重复注入',
  (flag) => {
    mockDefaultConfigFileExists(true);
    process.execArgv = [flag, '--no-warnings'];
    const task = new Task(createCron({ commanders: '', command: '' }), 1, 2);
    expect(task['execArgv']).toEqual([flag, '--no-warnings']);
  },
);

test(
  'runChildProcess 把 resolve 后的 execArgv 传给子进程',
  { timeout: 12_000 },
  async () => {
    // 真实 Node 加载 --config-file 时必须 cwd 下存在该文件，故这里单独 chdir；
    // 单元用例已改为 mock hasDefaultConfigFile，避免批量污染全局 cwd。
    configFileCaseDir = mkdtempSync(join(tmpdir(), 'aomex-cron-config-'));
    writeFileSync(join(configFileCaseDir, 'node.config.json'), '{}\n');
    const outFile = join(configFileCaseDir, 'execargv.json');
    const script = join(configFileCaseDir, 'child.mjs');
    writeFileSync(
      script,
      `
      import { writeFileSync } from 'node:fs';
      writeFileSync(${JSON.stringify(outFile)}, JSON.stringify(process.execArgv));
      `,
    );
    process.chdir(configFileCaseDir);
    process.execArgv = [];

    const cron = createCron({ commanders: '', command: 'foo:bar' });
    const task = new Task(cron, 1, 2);
    expect(task['execArgv']).toEqual(['--config-file=node.config.json']);
    // @ts-expect-error
    task.filePath = script;

    await task.runChildProcess();
    expect(JSON.parse(readFileSync(outFile, 'utf8'))).toEqual([
      '--config-file=node.config.json',
    ]);
  },
);
