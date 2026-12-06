import { expect, test, vitest } from 'vitest';
import type tty from 'node:tty';
import { ConsoleTransport } from '../../src/transports/console-transport';
import { styleText } from 'util';

function paint(style: Parameters<typeof styleText>[0], text: string) {
  return styleText(style, text, { validateStream: false });
}

function mockStream(isTTY: boolean): tty.WriteStream {
  return {
    isTTY,
    write: () => true,
  } as unknown as tty.WriteStream;
}

function withColorEnv(
  env: {
    FORCE_COLOR?: string | undefined;
    NO_COLOR?: string | undefined;
    NODE_DISABLE_COLORS?: string | undefined;
  },
  run: () => void,
) {
  const keys = ['FORCE_COLOR', 'NO_COLOR', 'NODE_DISABLE_COLORS'] as const;
  const prev: Record<(typeof keys)[number], string | undefined> = {
    FORCE_COLOR: process.env['FORCE_COLOR'],
    NO_COLOR: process.env['NO_COLOR'],
    NODE_DISABLE_COLORS: process.env['NODE_DISABLE_COLORS'],
  };
  try {
    for (const key of keys) {
      if (!(key in env)) continue;
      const value = env[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    run();
  } finally {
    for (const key of keys) {
      if (prev[key] === undefined) delete process.env[key];
      else process.env[key] = prev[key];
    }
  }
}

test('标准输出', async () => {
  const t = new ConsoleTransport({ colorize: false });
  const spy = vitest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  await t.consume({
    message: 'hello world',
    timestamp: new Date(1730296983321),
    level: 'info',
  });
  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy).toHaveBeenCalledWith('[info] 2024-10-30 22:03:03 hello world\n');
  spy.mockRestore();
});

test('固定 output 走同一流', async () => {
  const t = new ConsoleTransport({ output: process.stderr, colorize: false });
  const spy = vitest.spyOn(process.stderr, 'write').mockImplementation(() => true);
  await t.consume({
    message: 'hello world',
    timestamp: new Date(1730296983321),
    level: 'info',
  });
  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy).toHaveBeenLastCalledWith('[info] 2024-10-30 22:03:03 hello world\n');
  spy.mockRestore();
});

test('error/fatal 默认走 stderr', async () => {
  const t = new ConsoleTransport({ colorize: false });
  const out = vitest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  const err = vitest.spyOn(process.stderr, 'write').mockImplementation(() => true);

  await t.consume({
    message: 'ok',
    timestamp: new Date(1730296983321),
    level: 'info',
  });
  await t.consume({
    message: 'boom',
    timestamp: new Date(1730296983321),
    level: 'error',
  });

  expect(out).toHaveBeenCalledWith('[info] 2024-10-30 22:03:03 ok\n');
  expect(err).toHaveBeenCalledWith('[error] 2024-10-30 22:03:03 boom\n');
  out.mockRestore();
  err.mockRestore();
});

test('json 格式', async () => {
  const t = new ConsoleTransport({ format: 'json', colorize: false });
  const spy = vitest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  await t.consume({
    message: 'hello',
    timestamp: new Date(1730296983321),
    level: 'info',
  });
  expect(spy).toHaveBeenCalledWith(
    `${JSON.stringify({
      time: new Date(1730296983321).toISOString(),
      level: 'info',
      message: 'hello',
    })}\n`,
  );
  spy.mockRestore();
});

test('颜色', async () => {
  const t = new ConsoleTransport({
    colorize: true,
    colors: { info: 'green', warn: 'red' },
    stderrLevels: [],
  });
  const spy = vitest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  await t.consume({
    message: 'hello world',
    timestamp: new Date(1730296983321),
    level: 'info',
  });
  expect(spy).toHaveBeenLastCalledWith(
    `${paint('green', '[info]')} ${paint('green', '2024-10-30 22:03:03')} hello world\n`,
  );

  await t.consume({
    message: 'hello world',
    timestamp: new Date(1730296983321),
    level: 'warn',
  });
  expect(spy).toHaveBeenLastCalledWith(
    `${paint('red', '[warn]')} ${paint('red', '2024-10-30 22:03:03')} hello world\n`,
  );
  spy.mockRestore();
});

test('默认：TTY 开启着色', () => {
  withColorEnv(
    { FORCE_COLOR: undefined, NO_COLOR: undefined, NODE_DISABLE_COLORS: undefined },
    () => {
      const t = new ConsoleTransport({ stdout: mockStream(true) });
      expect(t['colorize']).toBe(true);
    },
  );
});

test('默认：非 TTY 关闭着色', () => {
  withColorEnv(
    { FORCE_COLOR: undefined, NO_COLOR: undefined, NODE_DISABLE_COLORS: undefined },
    () => {
      const t = new ConsoleTransport({ stdout: mockStream(false) });
      expect(t['colorize']).toBe(false);
    },
  );
});

test('默认：FORCE_COLOR=1 非 TTY 也开启', () => {
  withColorEnv(
    { FORCE_COLOR: '1', NO_COLOR: undefined, NODE_DISABLE_COLORS: undefined },
    () => {
      const t = new ConsoleTransport({ stdout: mockStream(false) });
      expect(t['colorize']).toBe(true);
    },
  );
});

test('默认：FORCE_COLOR=0 关闭着色', () => {
  withColorEnv(
    { FORCE_COLOR: '0', NO_COLOR: undefined, NODE_DISABLE_COLORS: undefined },
    () => {
      const t = new ConsoleTransport({ stdout: mockStream(true) });
      expect(t['colorize']).toBe(false);
    },
  );
});

test('默认：FORCE_COLOR=false 关闭着色', () => {
  withColorEnv(
    { FORCE_COLOR: 'false', NO_COLOR: undefined, NODE_DISABLE_COLORS: undefined },
    () => {
      const t = new ConsoleTransport({ stdout: mockStream(true) });
      expect(t['colorize']).toBe(false);
    },
  );
});

test('默认：FORCE_COLOR 空字符串开启着色', () => {
  withColorEnv(
    { FORCE_COLOR: '', NO_COLOR: undefined, NODE_DISABLE_COLORS: undefined },
    () => {
      const t = new ConsoleTransport({ stdout: mockStream(false) });
      expect(t['colorize']).toBe(true);
    },
  );
});

test('默认：NO_COLOR 关闭着色', () => {
  withColorEnv(
    { FORCE_COLOR: undefined, NO_COLOR: '1', NODE_DISABLE_COLORS: undefined },
    () => {
      const t = new ConsoleTransport({ stdout: mockStream(true) });
      expect(t['colorize']).toBe(false);
    },
  );
});

test('默认：NODE_DISABLE_COLORS 关闭着色', () => {
  withColorEnv(
    { FORCE_COLOR: undefined, NO_COLOR: undefined, NODE_DISABLE_COLORS: '1' },
    () => {
      const t = new ConsoleTransport({ stdout: mockStream(true) });
      expect(t['colorize']).toBe(false);
    },
  );
});

test('默认：FORCE_COLOR 优先于 NO_COLOR', () => {
  withColorEnv(
    { FORCE_COLOR: '1', NO_COLOR: '1', NODE_DISABLE_COLORS: undefined },
    () => {
      const t = new ConsoleTransport({ stdout: mockStream(false) });
      expect(t['colorize']).toBe(true);
    },
  );
});

test('默认：json 格式即使 FORCE_COLOR 也不着色', () => {
  withColorEnv(
    { FORCE_COLOR: '1', NO_COLOR: undefined, NODE_DISABLE_COLORS: undefined },
    () => {
      const t = new ConsoleTransport({ format: 'json', stdout: mockStream(true) });
      expect(t['colorize']).toBe(false);
    },
  );
});

test('显式 colorize 覆盖环境变量', () => {
  withColorEnv(
    { FORCE_COLOR: undefined, NO_COLOR: '1', NODE_DISABLE_COLORS: undefined },
    () => {
      expect(
        new ConsoleTransport({ colorize: true, stdout: mockStream(false) })['colorize'],
      ).toBe(true);
    },
  );
  withColorEnv(
    { FORCE_COLOR: '1', NO_COLOR: undefined, NODE_DISABLE_COLORS: undefined },
    () => {
      expect(
        new ConsoleTransport({ colorize: false, stdout: mockStream(true) })['colorize'],
      ).toBe(false);
    },
  );
});

test('固定 output 的 isTTY 决定默认着色', () => {
  withColorEnv(
    { FORCE_COLOR: undefined, NO_COLOR: undefined, NODE_DISABLE_COLORS: undefined },
    () => {
      expect(
        new ConsoleTransport({
          output: mockStream(true),
          stdout: mockStream(false),
        })['colorize'],
      ).toBe(true);
      expect(
        new ConsoleTransport({
          output: mockStream(false),
          stdout: mockStream(true),
        })['colorize'],
      ).toBe(false);
    },
  );
});

test('text 有 exception.stack 时追加栈', async () => {
  const t = new ConsoleTransport({ colorize: false });
  const spy = vitest.spyOn(process.stderr, 'write').mockImplementation(() => true);
  const stack = 'Error: boom\n    at foo';
  await t.consume({
    message: 'checkout failed',
    timestamp: new Date(1730296983321),
    level: 'error',
    exception: { type: 'Error', message: 'boom', stack },
  });
  expect(spy).toHaveBeenCalledWith(
    `[error] 2024-10-30 22:03:03 checkout failed\n${stack}\n`,
  );
  spy.mockRestore();
});

test('json 含 exception 字段', async () => {
  const t = new ConsoleTransport({ format: 'json', colorize: false });
  const spy = vitest.spyOn(process.stderr, 'write').mockImplementation(() => true);
  const exception = {
    type: 'Error',
    message: 'boom',
    stack: 'Error: boom',
  };
  await t.consume({
    message: 'checkout failed',
    timestamp: new Date(1730296983321),
    level: 'error',
    exception,
  });
  expect(spy).toHaveBeenCalledWith(
    `${JSON.stringify({
      time: new Date(1730296983321).toISOString(),
      level: 'error',
      message: 'checkout failed',
      exception,
    })}\n`,
  );
  spy.mockRestore();
});

test('text 无 stack 时输出 type: message', async () => {
  const t = new ConsoleTransport({ colorize: false });
  const spy = vitest.spyOn(process.stderr, 'write').mockImplementation(() => true);
  await t.consume({
    message: 'failed',
    timestamp: new Date(1730296983321),
    level: 'error',
    exception: { type: 'TypeError', message: 'bad' },
  });
  expect(spy).toHaveBeenCalledWith(
    '[error] 2024-10-30 22:03:03 failed\nTypeError: bad\n',
  );
  spy.mockRestore();
});

test('着色时仍追加 exception.stack', async () => {
  const t = new ConsoleTransport({
    colorize: true,
    colors: { error: 'red' },
    stderrLevels: [],
  });
  const spy = vitest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  const stack = 'Error: boom\n    at foo';
  await t.consume({
    message: 'failed',
    timestamp: new Date(1730296983321),
    level: 'error',
    exception: { type: 'Error', message: 'boom', stack },
  });
  expect(spy).toHaveBeenLastCalledWith(
    `${paint('red', '[error]')} ${paint('red', '2024-10-30 22:03:03')} failed\n${stack}\n`,
  );
  spy.mockRestore();
});

test('着色且无 stack 时追加 type: message', async () => {
  const t = new ConsoleTransport({
    colorize: true,
    colors: { error: 'red' },
    stderrLevels: [],
  });
  const spy = vitest.spyOn(process.stdout, 'write').mockImplementation(() => true);
  await t.consume({
    message: 'failed',
    timestamp: new Date(1730296983321),
    level: 'error',
    exception: { type: 'TypeError', message: 'bad' },
  });
  expect(spy).toHaveBeenLastCalledWith(
    `${paint('red', '[error]')} ${paint('red', '2024-10-30 22:03:03')} failed\nTypeError: bad\n`,
  );
  spy.mockRestore();
});
