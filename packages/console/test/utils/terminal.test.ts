import { afterEach, beforeEach, describe, expect, test, vitest } from 'vitest';
import { terminal } from '../../src';
import { styleText } from 'util';
import sleep from 'sleep-promise';
import symbols from 'log-symbols';
import { PassThrough } from 'node:stream';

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

const createMockTty = () => {
  const stdin = new PassThrough() as PassThrough & {
    isTTY: boolean;
    isRaw: boolean;
    setRawMode: (mode: boolean) => typeof stdin;
  };
  stdin.isTTY = true;
  stdin.isRaw = false;
  stdin.setRawMode = (mode: boolean) => {
    stdin.isRaw = mode;
    return stdin;
  };

  const writes: string[] = [];
  const stdout = {
    write(chunk: string | Uint8Array) {
      writes.push(String(chunk));
      return true;
    },
  };

  return { stdin, stdout, writes };
};

const press = async (stdin: PassThrough, sequence: string) => {
  stdin.write(sequence);
  await sleep(20);
};

describe('selectMany', () => {
  let stdoutSpy: ReturnType<typeof vitest.spyOn>;

  beforeEach(() => {
    stdoutSpy = vitest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  test('空格切换、全选与提交', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      hint: 'hint',
      stdin: stdin as never,
      stdout: stdout as never,
      choices: [
        { label: 'User', disabled: true },
        { label: '+ email_1', value: 'email_1', selected: true },
        { label: '- name_1', value: 'name_1', selected: true },
        { label: '+ age_1', value: 'age_1' },
      ],
    });

    await press(stdin, ' ');
    await press(stdin, '\u001b[B');
    await press(stdin, ' ');
    await press(stdin, 'a');
    await press(stdin, '\r');

    await expect(pending).resolves.toEqual(['email_1', 'name_1', 'age_1']);
  });

  test('默认未选中，单选后提交', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      choices: [
        { label: 'a', value: 'a' },
        { label: 'b', value: 'b' },
      ],
    });

    await press(stdin, '\u001b[B');
    await press(stdin, ' ');
    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['b']);
  });

  test('上键会回到末项', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      choices: [
        { label: 'a', value: 'a' },
        { label: 'b', value: 'b' },
      ],
    });

    await press(stdin, '\u001b[A');
    await press(stdin, ' ');
    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['b']);
  });

  test('没有可选项时直接返回空数组', async () => {
    const { stdin, stdout } = createMockTty();
    await expect(
      terminal.selectMany({
        message: '选择索引',
        stdin: stdin as never,
        stdout: stdout as never,
        choices: [{ label: 'User', disabled: true }],
      }),
    ).resolves.toEqual([]);
  });

  test('非 TTY 输入会抛错', async () => {
    await expect(
      terminal.selectMany({
        message: '选择索引',
        stdin: { isTTY: false } as never,
        choices: [{ label: 'a', value: 'a' }],
      }),
    ).rejects.toThrow('交互提示需要可进入原始模式的 TTY 标准输入');
  });

  test('Ctrl+C 中断', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      choices: [{ label: 'a', value: 'a' }],
    });
    const assertion = expect(pending).rejects.toThrow('已中断');

    await press(stdin, '\u0003');
    await assertion;
  });

  test('按键处理抛错会向上抛出', async () => {
    const { stdin, stdout } = createMockTty();
    const original = terminal.style.bind(terminal);
    let armed = false;
    const spy = vitest.spyOn(terminal, 'style').mockImplementation((color, value) => {
      if (armed) throw new Error('style boom');
      return original(color, value);
    });

    try {
      const pending = terminal.selectMany({
        message: '选择索引',
        stdin: stdin as never,
        stdout: stdout as never,
        choices: [{ label: 'a', value: 'a', selected: true }],
      });
      const assertion = expect(pending).rejects.toThrow('style boom');

      await sleep(20);
      armed = true;
      await press(stdin, ' ');
      await assertion;
    } finally {
      spy.mockRestore();
    }
  });

  test('未知按键会被忽略', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      choices: [{ label: 'a', value: 'a', selected: true }],
    });

    await press(stdin, 'x');
    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['a']);
  });

  test('可自定义主题、光标与切换键', async () => {
    const { stdin, stdout } = createMockTty();
    const styleSpy = vitest.spyOn(terminal, 'style');
    const pending = terminal.selectMany({
      message: '选择索引',
      hint: 'hint',
      stdin: stdin as never,
      stdout: stdout as never,
      theme: {
        selected: 'yellow',
        unselected: 'blue',
        disabled: 'magenta',
        hint: 'white',
        cursor: '❯',
        checked: '[x]',
        unchecked: '[ ]',
      },
      keys: { toggle: 'x', all: null },
      choices: [
        { label: 'User', disabled: true },
        { label: 'a', value: 'a' },
        { label: 'b', value: 'b' },
      ],
    });

    await press(stdin, 'a');
    await press(stdin, 'x');
    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['a']);
    expect(styleSpy).toHaveBeenCalledWith('magenta', '      User');
    expect(styleSpy).toHaveBeenCalledWith('yellow', '❯ [x] a');
    expect(styleSpy).toHaveBeenCalledWith('blue', '  [ ] b');
    expect(styleSpy).toHaveBeenCalledWith('white', 'hint');
    styleSpy.mockRestore();
  });

  test('默认按 Unicode 能力绘制复选框', async () => {
    const snapshot = snapshotUnicodeEnv();
    const { stdin, stdout } = createMockTty();
    const styleSpy = vitest.spyOn(terminal, 'style');

    try {
      setUnicodeSupport(true);
      const unicodePending = terminal.selectMany({
        message: '选择索引',
        stdin: stdin as never,
        stdout: stdout as never,
        choices: [
          { label: 'a', value: 'a', selected: true },
          { label: 'b', value: 'b' },
        ],
      });
      await press(stdin, '\r');
      await expect(unicodePending).resolves.toEqual(['a']);
      expect(styleSpy).toHaveBeenCalledWith('green', '> ◼ a');
      expect(styleSpy).toHaveBeenCalledWith('gray', '  ◻ b');

      styleSpy.mockClear();
      setUnicodeSupport(false);
      const ascii = createMockTty();
      const asciiPending = terminal.selectMany({
        message: '选择索引',
        stdin: ascii.stdin as never,
        stdout: ascii.stdout as never,
        choices: [
          { label: 'a', value: 'a', selected: true },
          { label: 'b', value: 'b' },
        ],
      });
      await press(ascii.stdin, '\r');
      await expect(asciiPending).resolves.toEqual(['a']);
      expect(styleSpy).toHaveBeenCalledWith('green', '> [+] a');
      expect(styleSpy).toHaveBeenCalledWith('gray', '  [ ] b');
    } finally {
      restoreUnicodeEnv(snapshot);
      styleSpy.mockRestore();
    }
  });

  test('自定义复选框长度不同时仍对齐', async () => {
    const { stdin, stdout } = createMockTty();
    const styleSpy = vitest.spyOn(terminal, 'style');
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      theme: {
        checked: 'YES',
        unchecked: 'N',
      },
      choices: [
        { label: 'Group', disabled: true },
        { label: 'a', value: 'a', selected: true },
        { label: 'b', value: 'b' },
      ],
    });

    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['a']);
    expect(styleSpy).toHaveBeenCalledWith('cyan', '      Group');
    expect(styleSpy).toHaveBeenCalledWith('green', '> YES a');
    expect(styleSpy).toHaveBeenCalledWith('gray', '  N   b');
    styleSpy.mockRestore();
  });

  test('loop 为 false 时下键停在末项', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      loop: false,
      choices: [
        { label: 'a', value: 'a' },
        { label: 'b', value: 'b' },
      ],
    });

    await press(stdin, '\u001b[B');
    await press(stdin, '\u001b[B');
    await press(stdin, ' ');
    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['b']);
  });

  test('少于 min 时不能提交', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      min: 1,
      choices: [
        { label: 'a', value: 'a' },
        { label: 'b', value: 'b' },
      ],
    });

    await press(stdin, '\r');
    await press(stdin, ' ');
    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['a']);
  });

  test('达到 max 后不能再选，也不能全选', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      max: 1,
      choices: [
        { label: 'a', value: 'a' },
        { label: 'b', value: 'b' },
      ],
    });

    await press(stdin, ' ');
    await press(stdin, '\u001b[B');
    await press(stdin, ' ');
    await press(stdin, 'a');
    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['a']);
  });

  test('初始选中超过 max 时不能提交', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      max: 1,
      choices: [
        { label: 'a', value: 'a', selected: true },
        { label: 'b', value: 'b', selected: true },
      ],
    });

    await press(stdin, '\r');
    await press(stdin, ' ');
    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['b']);
  });

  test('loop 为 false 时上键停在首项', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      loop: false,
      choices: [
        { label: 'a', value: 'a' },
        { label: 'b', value: 'b' },
      ],
    });

    await press(stdin, '\u001b[A');
    await press(stdin, ' ');
    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['a']);
  });

  test('结束后恢复 stdin 暂停态与 raw mode', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      choices: [{ label: 'a', value: 'a', selected: true }],
    });

    await sleep(20);
    expect(stdin.isRaw).toBe(true);
    expect(stdin.readableFlowing).toBe(true);

    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['a']);
    expect(stdin.isRaw).toBe(false);
    expect(stdin.isPaused()).toBe(true);
    expect(stdin.readableFlowing).toBe(false);
  });

  test('Ctrl+C 后恢复 stdin 暂停态与 raw mode', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      choices: [{ label: 'a', value: 'a' }],
    });
    const assertion = expect(pending).rejects.toThrow('已中断');

    await press(stdin, '\u0003');
    await assertion;
    expect(stdin.isRaw).toBe(false);
    expect(stdin.isPaused()).toBe(true);
  });

  test('按键处理抛错后恢复 stdin 暂停态', async () => {
    const { stdin, stdout } = createMockTty();
    const original = terminal.style.bind(terminal);
    let armed = false;
    const spy = vitest.spyOn(terminal, 'style').mockImplementation((color, value) => {
      if (armed) throw new Error('style boom');
      return original(color, value);
    });

    try {
      const pending = terminal.selectMany({
        message: '选择索引',
        stdin: stdin as never,
        stdout: stdout as never,
        choices: [{ label: 'a', value: 'a', selected: true }],
      });
      const assertion = expect(pending).rejects.toThrow('style boom');

      await sleep(20);
      armed = true;
      await press(stdin, ' ');
      await assertion;
      expect(stdin.isRaw).toBe(false);
      expect(stdin.isPaused()).toBe(true);
    } finally {
      spy.mockRestore();
    }
  });

  test('进入前已在流动的 stdin 结束后保持流动', async () => {
    const { stdin, stdout } = createMockTty();
    stdin.resume();
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      choices: [{ label: 'a', value: 'a', selected: true }],
    });

    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['a']);
    expect(stdin.isRaw).toBe(false);
    expect(stdin.readableFlowing).toBe(true);
    expect(stdin.isPaused()).toBe(false);
  });

  test('isRaw 为空时结束后关闭 raw mode', async () => {
    const { stdin, stdout } = createMockTty();
    stdin.isRaw = undefined as never;
    const pending = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      choices: [{ label: 'a', value: 'a', selected: true }],
    });

    await press(stdin, '\r');
    await expect(pending).resolves.toEqual(['a']);
    expect(stdin.isRaw).toBe(false);
    expect(stdin.isPaused()).toBe(true);
  });

  test('连续提示后仍恢复 stdin 暂停态', async () => {
    const { stdin, stdout } = createMockTty();
    const selected = terminal.selectMany({
      message: '选择索引',
      stdin: stdin as never,
      stdout: stdout as never,
      choices: [{ label: 'a', value: 'a', selected: true }],
    });
    await press(stdin, '\r');
    await expect(selected).resolves.toEqual(['a']);
    expect(stdin.isPaused()).toBe(true);

    const confirmed = terminal.confirmYesNo('确认？', {
      stdin: stdin as never,
      stdout: stdout as never,
    });
    await press(stdin, 'y');
    await expect(confirmed).resolves.toBe(true);
    expect(stdin.isRaw).toBe(false);
    expect(stdin.isPaused()).toBe(true);
  });
});

describe('confirmYesNo', () => {
  let stdoutSpy: ReturnType<typeof vitest.spyOn>;

  beforeEach(() => {
    stdoutSpy = vitest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  });

  afterEach(() => {
    stdoutSpy.mockRestore();
  });

  test('按 y 确认', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.confirmYesNo('确认？', {
      stdin: stdin as never,
      stdout: stdout as never,
    });
    await press(stdin, 'x');
    await press(stdin, 'y');
    await expect(pending).resolves.toBe(true);
  });

  test('按 N 取消', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.confirmYesNo('确认？', {
      stdin: stdin as never,
      stdout: stdout as never,
    });
    await press(stdin, 'N');
    await expect(pending).resolves.toBe(false);
  });

  test('非 TTY 输入会抛错', async () => {
    await expect(
      terminal.confirmYesNo('确认？', {
        stdin: { isTTY: false } as never,
      }),
    ).rejects.toThrow('交互提示需要可进入原始模式的 TTY 标准输入');
  });

  test('Ctrl+C 中断', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.confirmYesNo('确认？', {
      stdin: stdin as never,
      stdout: stdout as never,
    });
    const assertion = expect(pending).rejects.toThrow('已中断');
    await press(stdin, '\u0003');
    await assertion;
  });

  test('可自定义确认键', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.confirmYesNo('确认？', {
      stdin: stdin as never,
      stdout: stdout as never,
      yes: ['是'],
      no: ['否'],
    });
    await press(stdin, 'y');
    stdin.write('是');
    await sleep(20);
    await expect(pending).resolves.toBe(true);
  });

  test('可自定义取消键', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.confirmYesNo('确认？', {
      stdin: stdin as never,
      stdout: stdout as never,
      yes: ['是'],
      no: ['否'],
    });
    stdin.write('否');
    await sleep(20);
    await expect(pending).resolves.toBe(false);
  });

  test('结束后恢复 stdin 暂停态与 raw mode', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.confirmYesNo('确认？', {
      stdin: stdin as never,
      stdout: stdout as never,
    });
    await press(stdin, 'y');
    await expect(pending).resolves.toBe(true);
    expect(stdin.isRaw).toBe(false);
    expect(stdin.isPaused()).toBe(true);
    expect(stdin.readableFlowing).toBe(false);
  });

  test('Ctrl+C 后恢复 stdin 暂停态与 raw mode', async () => {
    const { stdin, stdout } = createMockTty();
    const pending = terminal.confirmYesNo('确认？', {
      stdin: stdin as never,
      stdout: stdout as never,
    });
    const assertion = expect(pending).rejects.toThrow('已中断');
    await press(stdin, '\u0003');
    await assertion;
    expect(stdin.isRaw).toBe(false);
    expect(stdin.isPaused()).toBe(true);
  });
});

describe('confirmYesNo 默认标准流', () => {
  test('未传 stdin/stdout 时读取 process 流', async () => {
    const { stdin } = createMockTty();
    const stdinDesc = Object.getOwnPropertyDescriptor(process, 'stdin');
    Object.defineProperty(process, 'stdin', { configurable: true, value: stdin });
    const stdoutSpy = vitest
      .spyOn(process.stdout, 'write')
      .mockImplementation(() => true);

    try {
      const pending = terminal.confirmYesNo('确认？');
      await press(stdin, 'y');
      await expect(pending).resolves.toBe(true);
    } finally {
      stdoutSpy.mockRestore();
      if (stdinDesc) Object.defineProperty(process, 'stdin', stdinDesc);
    }
  });
});

describe('selectMany 默认标准流', () => {
  test('未传 stdin/stdout 时读取 process 流', async () => {
    const { stdin } = createMockTty();
    const stdinDesc = Object.getOwnPropertyDescriptor(process, 'stdin');
    Object.defineProperty(process, 'stdin', { configurable: true, value: stdin });
    const stdoutSpy = vitest
      .spyOn(process.stdout, 'write')
      .mockImplementation(() => true);

    try {
      const pending = terminal.selectMany({
        message: '选择索引',
        choices: [{ label: 'a', value: 'a', selected: true }],
      });
      await press(stdin, '\r');
      await expect(pending).resolves.toEqual(['a']);
    } finally {
      stdoutSpy.mockRestore();
      if (stdinDesc) Object.defineProperty(process, 'stdin', stdinDesc);
    }
  });
});
