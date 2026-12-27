import { afterEach, beforeEach, describe, expect, test, vitest } from 'vitest';
import { terminal } from '../../src';
import { styleText } from 'util';
import sleep from 'sleep-promise';
import symbols from 'log-symbols';

test('生成表格', () => {
  expect(
    terminal.generateTable([
      ['编号', '姓名', '性别'],
      [1, '张三', '男'],
      [2, '李四', '男'],
      [3, '翠花', '女'],
    ]),
  ).toMatchInlineSnapshot(`
    "╔══════╤══════╤══════╗
    ║ 编号 │ 姓名 │ 性别 ║
    ╟──────┼──────┼──────╢
    ║ 1    │ 张三 │ 男   ║
    ╟──────┼──────┼──────╢
    ║ 2    │ 李四 │ 男   ║
    ╟──────┼──────┼──────╢
    ║ 3    │ 翠花 │ 女   ║
    ╚══════╧══════╧══════╝"
  `);
});

test('打印表格', () => {
  const spy = vitest.spyOn(console, 'log');
  terminal.printTable([
    ['编号', '姓名', '性别'],
    [1, '张三', '男'],
    [2, '李四', '男'],
    [3, '翠花', '女'],
  ]);
  expect(spy).toHaveBeenCalledWith(
    `╔══════╤══════╤══════╗
║ 编号 │ 姓名 │ 性别 ║
╟──────┼──────┼──────╢
║ 1    │ 张三 │ 男   ║
╟──────┼──────┼──────╢
║ 2    │ 李四 │ 男   ║
╟──────┼──────┼──────╢
║ 3    │ 翠花 │ 女   ║
╚══════╧══════╧══════╝`,
  );
  spy.mockRestore();
});

test('警告', () => {
  const spy = vitest.spyOn(console, 'warn');
  terminal.printWarning('放学别跑');
  expect(spy).toHaveBeenCalledTimes(1);
  terminal.printWarning(1, true, {}, []);
  spy.mockRestore();
});

test('日志', () => {
  const spy = vitest.spyOn(console, 'log');
  terminal.print('放学别跑');
  expect(spy).toHaveBeenCalledTimes(1);
  terminal.print(1, true, {}, []);
  spy.mockRestore();
});

test('错误', () => {
  const spy = vitest.spyOn(console, 'error');
  terminal.printError('放学别跑');
  expect(spy).toHaveBeenCalledTimes(1);
  terminal.printError(1, true, {}, []);
  spy.mockRestore();
});

test('成功', () => {
  const spy = vitest.spyOn(console, 'log');
  terminal.printSuccess('放学跑了');
  expect(spy).toHaveBeenCalledTimes(1);
  terminal.printSuccess(1, true, {}, []);
  spy.mockRestore();
});

test('删除样式', () => {
  expect(terminal.stripStyle(styleText('red', '放学别跑'))).toBe('放学别跑');
});

test('清屏会写入控制序列', async () => {
  const spy = vitest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  await terminal.clearScreen();
  expect(spy).toHaveBeenCalled();
  spy.mockRestore();
});

const unicodeEnvKeys = [
  'TERM',
  'TERM_PROGRAM',
  'WT_SESSION',
  'TERMINUS_SUBLIME',
  'ConEmuTask',
  'TERMINAL_EMULATOR',
] as const;

const snapshotUnicodeEnv = () => {
  const snapshot: Record<(typeof unicodeEnvKeys)[number], string | undefined> = {
    TERM: process.env['TERM'],
    TERM_PROGRAM: process.env['TERM_PROGRAM'],
    WT_SESSION: process.env['WT_SESSION'],
    TERMINUS_SUBLIME: process.env['TERMINUS_SUBLIME'],
    ConEmuTask: process.env['ConEmuTask'],
    TERMINAL_EMULATOR: process.env['TERMINAL_EMULATOR'],
  };
  return snapshot;
};

const restoreUnicodeEnv = (
  snapshot: Record<(typeof unicodeEnvKeys)[number], string | undefined>,
) => {
  for (const key of unicodeEnvKeys) {
    const value = snapshot[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
};

const setUnicodeSupport = (supported: boolean) => {
  if (process.platform !== 'win32') {
    process.env['TERM'] = supported ? 'xterm-256color' : 'linux';
    return;
  }
  if (supported) {
    process.env['WT_SESSION'] = '1';
    return;
  }
  for (const key of unicodeEnvKeys) {
    delete process.env[key];
  }
};

describe('createSession', () => {
  let writes: string[] = [];
  let spy: ReturnType<typeof vitest.spyOn>;
  let envSnapshot: ReturnType<typeof snapshotUnicodeEnv>;

  beforeEach(() => {
    envSnapshot = snapshotUnicodeEnv();
    writes = [];
    spy = vitest.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      writes.push(String(chunk));
      return true;
    });
  });

  afterEach(() => {
    spy.mockRestore();
    restoreUnicodeEnv(envSnapshot);
    vitest.useRealTimers();
  });

  test('可刷新并持久化输出', async () => {
    const session = await terminal.createSession();
    session.update('hello');
    expect(writes.some((chunk) => chunk.includes('hello'))).toBeTruthy();

    session.update('%success% done');
    session.commit();
    expect(terminal.stripStyle(writes.join(''))).toContain('done');
  });

  test('相同文字不重复刷新', async () => {
    const session = await terminal.createSession();
    session.update('hello');
    const count = writes.length;
    session.update('hello');
    expect(writes.length).toBe(count);
    session.commit();
  });

  test('占位符会替换为对应图标', async () => {
    setUnicodeSupport(true);
    const session = await terminal.createSession();
    session.update('%success% %error% %warning% %info% %skip% %prepare%');
    const text = terminal.stripStyle(writes.join(''));
    expect(text).not.toContain('%success%');
    expect(text).not.toContain('%error%');
    expect(text).not.toContain('%warning%');
    expect(text).not.toContain('%info%');
    expect(text).not.toContain('%skip%');
    expect(text).not.toContain('%prepare%');
    expect(text).toContain(terminal.stripStyle(symbols.success));
    expect(text).toContain(terminal.stripStyle(symbols.error));
    expect(text).toContain(terminal.stripStyle(symbols.warning));
    expect(text).toContain(terminal.stripStyle(symbols.info));
    expect(text).toContain('↓');
    expect(text).toContain('◼');
    session.commit();
  });

  test('不支持 Unicode 时使用 ASCII 图标', async () => {
    setUnicodeSupport(false);
    const session = await terminal.createSession();
    session.update('%skip% %prepare% %loading%');
    const text = terminal.stripStyle(writes.join(''));
    expect(text).toContain('-');
    expect(text).toContain('.');
    session.commit();
  });

  test('loading 会定时切换帧，重复 loading 共用同一个 timer', async () => {
    setUnicodeSupport(true);
    vitest.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const setIntervalSpy = vitest.spyOn(globalThis, 'setInterval');
    const session = await terminal.createSession();

    session.update('%loading% wait');
    expect(terminal.stripStyle(writes.join(''))).toContain('⠋');

    session.update('%loading% still');
    expect(setIntervalSpy).toHaveBeenCalledTimes(1);

    vitest.advanceTimersByTime(80);
    expect(terminal.stripStyle(writes.join(''))).toContain('⠙');

    vitest.advanceTimersByTime(80 * 9);
    expect(terminal.stripStyle(writes.join(''))).toContain('⠋ still');

    session.update('done');
    const afterStop = writes.length;
    vitest.advanceTimersByTime(160);
    expect(writes.length).toBe(afterStop);

    session.commit();
    setIntervalSpy.mockRestore();
  });

  test('ASCII loading 帧会循环', async () => {
    setUnicodeSupport(false);
    vitest.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const session = await terminal.createSession();
    session.update('%loading% wait');
    expect(terminal.stripStyle(writes.join(''))).toContain('-');

    vitest.advanceTimersByTime(80);
    expect(terminal.stripStyle(writes.join(''))).toContain('\\');

    vitest.advanceTimersByTime(80 * 3);
    expect(terminal.stripStyle(writes.at(-1) ?? '')).toContain('-');
    session.commit();
  });
});

describe('流程动画', () => {
  test('正常流程', async () => {
    const result = await terminal.runTasks<{ value: string }>([
      {
        title: 'a',
        async task(ctx, task) {
          await sleep(100);
          ctx.value += '-' + task.title;
        },
      },
      {
        title: 'b',
        async task(ctx, task) {
          ctx.value += task.title;
        },
      },
      {
        title: 'c',
        async task(ctx, task) {
          ctx.value += task.title;
        },
      },
    ]);

    expect(result).toMatchInlineSnapshot(`
      {
        "context": {
          "value": "undefined-abc",
        },
        "error": null,
      }
    `);
  });

  test('跳过', async () => {
    const result = await terminal.runTasks<{ value: string }>([
      {
        title: 'a',
        skip: () => false,
        async task(ctx, task) {
          await sleep(100);
          ctx.value += '-' + task.title;
        },
      },
      {
        title: 'b',
        skip: true,
        async task(ctx, task) {
          ctx.value += task.title;
        },
      },
      {
        title: 'c',
        skip: async () => false,
        async task(ctx, task) {
          ctx.value += task.title;
        },
      },
      {
        title: 'd',
        skip: async () => true,
        async task(ctx, task) {
          ctx.value += task.title;
        },
      },
    ]);

    expect(result).toMatchInlineSnapshot(`
      {
        "context": {
          "value": "undefined-ac",
        },
        "error": null,
      }
    `);
  });

  test('批量执行', async () => {
    const result = await terminal.runTasks<{ value: string }>(
      [
        {
          title: 'a',
          async task(ctx, task) {
            await sleep(1000);
            ctx.value += '-' + task.title;
          },
        },
        {
          title: 'b',
          async task(ctx, task) {
            await sleep(2000);
            ctx.value += '-' + task.title;
          },
        },
        {
          title: 'c',
          async task(ctx, task) {
            await sleep(400);
            ctx.value += '-' + task.title;
          },
        },
      ],
      {
        concurrent: true,
      },
    );

    expect(result).toMatchInlineSnapshot(`
      {
        "context": {
          "value": "undefined-c-a-b",
        },
        "error": null,
      }
    `);
  });

  test('按顺序执行报错', async () => {
    const result = await terminal.runTasks<{ value: string }>([
      {
        title: 'a',
        async task(ctx, task) {
          await sleep(100);
          ctx.value += '-' + task.title;
        },
      },
      {
        title: 'b',
        async task() {
          throw new Error('abc');
        },
      },
      {
        title: 'c',
        async task(ctx, task) {
          ctx.value += task.title;
        },
      },
    ]);

    expect(result).toMatchInlineSnapshot(`
      {
        "context": {
          "value": "undefined-a",
        },
        "error": [Error: abc],
      }
    `);
  });

  test('批量执行报错', async () => {
    const result = await terminal.runTasks<{ value: string }>(
      [
        {
          title: 'a',
          async task() {
            await sleep(1000);
            throw new Error('a_a');
          },
        },
        {
          title: 'b',
          async task() {
            await sleep(2000);
            throw new Error('b_b');
          },
        },
        {
          title: 'c',
          async task(ctx, task) {
            await sleep(400);
            ctx.value += '-' + task.title;
          },
        },
      ],
      {
        concurrent: true,
      },
    );

    expect(result).toMatchInlineSnapshot(`
      {
        "context": {
          "value": "undefined-c",
        },
        "errors": [
          [Error: a_a],
          [Error: b_b],
        ],
      }
    `);
  });

  test('修改状态', async () => {
    const result = await terminal.runTasks<{ value: string }>([
      {
        title: 'a',
        async task(ctx, task) {
          ctx.value += '-' + task.status;
          task.status = 'skip';
          ctx.value += '-' + task.status;
        },
      },
    ]);

    expect(result).toMatchInlineSnapshot(`
      {
        "context": {
          "value": "undefined-loading-skip",
        },
        "error": null,
      }
    `);
  });

  test('可读写任务标题与后缀', async () => {
    const result = await terminal.runTasks<{ value: string }>([
      {
        title: 'old',
        async task(ctx, task) {
          ctx.value = `${task.title}|${task.suffix}`;
          task.title = 'new';
          task.suffix = 'ok';
          ctx.value += `-${task.title}|${task.suffix}`;
        },
      },
    ]);

    expect(result).toEqual({
      context: { value: 'old|-new|ok' },
      error: null,
    });
  });
});
