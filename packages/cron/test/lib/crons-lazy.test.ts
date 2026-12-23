import { execFile } from 'node:child_process';
import { rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import { expect, test } from 'vitest';

const execFileAsync = promisify(execFile);
const cronRoot = join(dirname(import.meta.dirname), '..');

const runInChild = async (source: string) => {
  const { stdout } = await execFileAsync(
    process.execPath,
    ['--import', 'tsx', '--input-type=module', '-e', source],
    { cwd: cronRoot },
  );
  return stdout.trim();
};

const cacheCheck = `
  const req = createRequire(${JSON.stringify(join(cronRoot, 'package.json'))});
  const loaded = Object.keys(req.cache).some((id) =>
    id.replaceAll('\\\\', '/').includes('/cron-parser/'),
  );
`;

test('导入 @aomex/cron 时不加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    await import(${JSON.stringify(join(cronRoot, 'src/index.ts'))});
    ${cacheCheck}
    console.log(loaded ? 'loaded' : 'lazy');
  `);
  expect(stdout).toBe('lazy');
});

test('导入任务 CLI 入口时不加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    await import(${JSON.stringify(join(cronRoot, 'test/mock/app-for-alive.ts'))});
    ${cacheCheck}
    console.log(loaded ? 'loaded' : 'lazy');
  `);
  expect(stdout).toBe('lazy');
});

test('执行业务指令时不加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    import { Commander, commanders } from '@aomex/console';
    import { TestConsoleApp } from ${JSON.stringify(join(cronRoot, '../console/src/testing.ts'))};
    import { crons } from ${JSON.stringify(join(cronRoot, 'src/index.ts'))};
    const commander = new Commander();
    commander.create('ping', { action() {} });
    const app = new TestConsoleApp({
      mount: [crons({ commanders: '', port: 9786 }), commanders([commander])],
    });
    const code = await app.run('ping');
    ${cacheCheck}
    console.log(code === 0 && !loaded ? 'lazy' : 'loaded');
  `);
  expect(stdout).toBe('lazy');
});

test('执行任务子进程指令时不加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    import { readFileSync } from 'node:fs';
    import { join } from 'node:path';
    const { appForAlive } = await import(${JSON.stringify(join(cronRoot, 'test/mock/app-for-alive.ts'))});
    const logFile = ${JSON.stringify(join(cronRoot, 'test/mock/commanders/alive.log'))};
    void appForAlive.run('schedule:alive');
    let started = false;
    const startedAt = Date.now();
    while (Date.now() - startedAt < 3_000) {
      try {
        if (readFileSync(logFile, 'utf8').includes('start loop')) {
          started = true;
          break;
        }
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    ${cacheCheck}
    console.log(started && !loaded ? 'lazy' : 'loaded');
    process.exit(0);
  `);
  expect(stdout.split('\n').at(-1)).toBe('lazy');
  await rm(join(cronRoot, 'test/mock/commanders/alive.log'), { force: true });
});

test('执行 cron:eject 时才加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    import { TestConsoleApp } from ${JSON.stringify(join(cronRoot, '../console/src/testing.ts'))};
    import { crons } from ${JSON.stringify(join(cronRoot, 'src/index.ts'))};
    const app = new TestConsoleApp({
      mount: [crons({
        commanders: ${JSON.stringify(join(cronRoot, 'test/mock/commanders/eject.cmd.ts'))},
        port: 9786,
      })],
    });
    await app.run('cron:eject');
    ${cacheCheck}
    console.log(loaded ? 'loaded' : 'lazy');
  `);
  expect(stdout.split('\n').at(-1)).toBe('loaded');
});

test('执行 cron:start 时才加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    import { TestConsoleApp } from ${JSON.stringify(join(cronRoot, '../console/src/testing.ts'))};
    import { crons } from ${JSON.stringify(join(cronRoot, 'src/index.ts'))};
    const app = new TestConsoleApp({
      mount: [crons({
        commanders: ${JSON.stringify(join(cronRoot, 'test/mock/commanders/empty.cmd.ts'))},
        port: 9786,
      })],
    });
    const code = await app.run('cron:start');
    ${cacheCheck}
    console.log(code === 0 && loaded ? 'loaded' : 'lazy');
  `);
  expect(stdout).toBe('loaded');
});

const unusedPortSource = `
  import { createServer } from 'node:net';
  const port = await new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close(() => resolve(address.port));
    });
  });
`;

test('执行 cron:stop 时不加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    import { TestConsoleApp } from ${JSON.stringify(join(cronRoot, '../console/src/testing.ts'))};
    import { crons } from ${JSON.stringify(join(cronRoot, 'src/index.ts'))};
    ${unusedPortSource}
    const app = new TestConsoleApp({
      mount: [crons({ commanders: '', port })],
    });
    const code = await app.run('cron:stop');
    ${cacheCheck}
    console.log(code === 0 && !loaded ? 'lazy' : 'loaded');
    process.exit(0);
  `);
  expect(stdout.split('\n').at(-1)).toBe('lazy');
});

test('执行 cron:stats 时不加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    import { TestConsoleApp } from ${JSON.stringify(join(cronRoot, '../console/src/testing.ts'))};
    import { crons } from ${JSON.stringify(join(cronRoot, 'src/index.ts'))};
    ${unusedPortSource}
    const app = new TestConsoleApp({
      mount: [crons({ commanders: '', port })],
    });
    const code = await app.run('cron:stats');
    ${cacheCheck}
    console.log(code === 0 && !loaded ? 'lazy' : 'loaded');
    process.exit(0);
  `);
  expect(stdout.split('\n').at(-1)).toBe('lazy');
});

test('收集 help 文档时加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    import { collectConsoleDocument } from '@aomex/console';
    import { TestConsoleApp } from ${JSON.stringify(join(cronRoot, '../console/src/testing.ts'))};
    import { crons } from ${JSON.stringify(join(cronRoot, 'src/index.ts'))};
    await collectConsoleDocument({
      document: {},
      middlewareList: [crons({ commanders: '', port: 9786 })],
      app: new TestConsoleApp({}),
    });
    ${cacheCheck}
    console.log(loaded ? 'loaded' : 'lazy');
  `);
  expect(stdout).toBe('loaded');
});

test('无参数帮助时加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    import { TestConsoleApp } from ${JSON.stringify(join(cronRoot, '../console/src/testing.ts'))};
    import { crons } from ${JSON.stringify(join(cronRoot, 'src/index.ts'))};
    const app = new TestConsoleApp({
      mount: [crons({ commanders: '', port: 9786 })],
    });
    process.argv = [process.argv[0], 'cli'];
    await app.run();
    ${cacheCheck}
    console.log(loaded ? 'loaded' : 'lazy');
  `);
  expect(stdout.split('\n').at(-1)).toBe('loaded');
});

test('传入 --help 时加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    import { TestConsoleApp } from ${JSON.stringify(join(cronRoot, '../console/src/testing.ts'))};
    import { crons } from ${JSON.stringify(join(cronRoot, 'src/index.ts'))};
    const app = new TestConsoleApp({
      mount: [crons({ commanders: '', port: 9786 })],
    });
    await app.run('-h');
    ${cacheCheck}
    console.log(loaded ? 'loaded' : 'lazy');
  `);
  expect(stdout.split('\n').at(-1)).toBe('loaded');
});

test('未知指令推荐时加载 cron-parser', async () => {
  const stdout = await runInChild(`
    import { createRequire } from 'node:module';
    import { TestConsoleApp } from ${JSON.stringify(join(cronRoot, '../console/src/testing.ts'))};
    import { crons } from ${JSON.stringify(join(cronRoot, 'src/index.ts'))};
    const app = new TestConsoleApp({
      mount: [crons({ commanders: '', port: 9786 })],
    });
    const code = await app.run('cron:eject123');
    ${cacheCheck}
    console.log(code === 1 && loaded ? 'loaded' : 'lazy');
  `);
  expect(stdout.split('\n').at(-1)).toBe('loaded');
});
