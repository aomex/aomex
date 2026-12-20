import { afterEach, expect, test } from 'vitest';
import { cron, crons } from '../../src';
import { Cron } from '../../src/lib/cron';
import { ChildOptions } from '../../src/lib/child-options';
import { Task } from '../../src/lib/task';
import { collectCrontab } from '../../src/lib/collect-crontab';
import type { CronOptions, CronsOptions } from '../../src/lib/type';
import { createTestConsoleLogger } from '../../../console/src/testing';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const testDir = dirname(import.meta.dirname);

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
  return new Cron({ ...rest, commanders, port, crontab }, createTestConsoleLogger());
}

test('未配置 child 时默认注入 --optimize-for-size，不注入堆上限', () => {
  const cron = createCron({ time: '* * * * *', command: 'foo:bar' });
  expect(cron.getChildExecArgv()).toEqual(['--optimize-for-size', '--v8-pool-size=1']);
});

test('optimizeForSize 为 false 时注入 --no-optimize-for-size', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { optimizeForSize: false },
  });
  expect(cron.getChildExecArgv()).toEqual(['--no-optimize-for-size', '--v8-pool-size=1']);
});

test('optimizeForSize 为 true 时注入 --optimize-for-size', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { optimizeForSize: true },
  });
  expect(cron.getChildExecArgv()).toEqual(['--optimize-for-size', '--v8-pool-size=1']);
});

test('maxOldSpaceSize 为数字时注入 --max-old-space-size', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { maxOldSpaceSize: 512 },
  });
  expect(cron.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size=512',
    '--v8-pool-size=1',
  ]);
});

test('maxOldSpaceSize 为 1 时合法', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { maxOldSpaceSize: 1 },
  });
  expect(cron.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size=1',
    '--v8-pool-size=1',
  ]);
});

test('maxOldSpaceSize 为百分比字符串时注入 --max-old-space-size-percentage', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { maxOldSpaceSize: '50%' },
  });
  expect(cron.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size-percentage=50',
    '--v8-pool-size=1',
  ]);
});

test('maxOldSpaceSize 允许大于 0 且不超过 100 的小数百分比', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { maxOldSpaceSize: '12.5%' },
  });
  expect(cron.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size-percentage=12.5',
    '--v8-pool-size=1',
  ]);
});

test('maxOldSpaceSize 为 100% 时合法', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { maxOldSpaceSize: '100%' },
  });
  expect(cron.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size-percentage=100',
    '--v8-pool-size=1',
  ]);
});

test('maxOldSpaceSize 允许小于 1 的百分比', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { maxOldSpaceSize: '0.5%' },
  });
  expect(cron.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size-percentage=0.5',
    '--v8-pool-size=1',
  ]);
});

test('optimizeForSize 与数字 maxOldSpaceSize 可同时生效', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { optimizeForSize: false, maxOldSpaceSize: 256 },
  });
  expect(cron.getChildExecArgv()).toEqual([
    '--no-optimize-for-size',
    '--max-old-space-size=256',
    '--v8-pool-size=1',
  ]);
});

test('optimizeForSize 与百分比 maxOldSpaceSize 可同时生效', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { optimizeForSize: true, maxOldSpaceSize: '40%' },
  });
  expect(cron.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size-percentage=40',
    '--v8-pool-size=1',
  ]);
});

test('uvThreadpoolSize 为 1 时合法', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { uvThreadpoolSize: 1 },
  });
  expect(cron.getChildEnv()).toEqual({ UV_THREADPOOL_SIZE: '1', MALLOC_ARENA_MAX: '2' });
});

test('uvThreadpoolSize 为 2 时合法', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { uvThreadpoolSize: 2 },
  });
  expect(cron.getChildEnv()).toEqual({ UV_THREADPOOL_SIZE: '2', MALLOC_ARENA_MAX: '2' });
});

test('uvThreadpoolSize 为 3 时合法', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { uvThreadpoolSize: 3 },
  });
  expect(cron.getChildEnv()).toEqual({ UV_THREADPOOL_SIZE: '3', MALLOC_ARENA_MAX: '2' });
});

test('uvThreadpoolSize 为 1024 时合法', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { uvThreadpoolSize: 1024 },
  });
  expect(cron.getChildEnv()).toEqual({
    UV_THREADPOOL_SIZE: '1024',
    MALLOC_ARENA_MAX: '2',
  });
});

test('未配置 child 时默认写入 UV_THREADPOOL_SIZE=2', () => {
  const cron = createCron({ time: '* * * * *', command: 'foo:bar' });
  expect(cron.getChildEnv()).toEqual({ UV_THREADPOOL_SIZE: '2', MALLOC_ARENA_MAX: '2' });
});

test('空 child 对象仍默认注入 --optimize-for-size，不注入堆上限', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: {},
  });
  expect(cron.getChildExecArgv()).toEqual(['--optimize-for-size', '--v8-pool-size=1']);
});

test('v8PoolSize 为 1 时注入 --v8-pool-size=1', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { v8PoolSize: 1 },
  });
  expect(cron.getChildExecArgv()).toEqual(['--optimize-for-size', '--v8-pool-size=1']);
});

test('v8PoolSize 为 4 时注入 --v8-pool-size=4', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { v8PoolSize: 4 },
  });
  expect(cron.getChildExecArgv()).toEqual(['--optimize-for-size', '--v8-pool-size=4']);
});

test('v8PoolSize 为 16 时注入 --v8-pool-size=16', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { v8PoolSize: 16 },
  });
  expect(cron.getChildExecArgv()).toEqual(['--optimize-for-size', '--v8-pool-size=16']);
});

test('optimizeForSize 为 system 时不注入优化开关', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { optimizeForSize: 'system' },
  });
  expect(cron.getChildExecArgv()).toEqual(['--v8-pool-size=1']);
});

test('v8PoolSize 为 system 时不注入 --v8-pool-size', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { v8PoolSize: 'system' },
  });
  expect(cron.getChildExecArgv()).toEqual(['--optimize-for-size']);
});

test('有默认值的 execArgv 参数都为 system 时不注入任何开关', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: {
      optimizeForSize: 'system',
      v8PoolSize: 'system',
    },
  });
  expect(cron.getChildExecArgv()).toEqual([]);
});

test('mallocArenaMax 为 1 时合法', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { mallocArenaMax: 1 },
  });
  expect(cron.getChildEnv()).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '1',
  });
});

test('mallocArenaMax 为 4 时合法', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { mallocArenaMax: 4 },
  });
  expect(cron.getChildEnv()).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '4',
  });
});

test('未配置 child 时默认写入 MALLOC_ARENA_MAX=2', () => {
  const cron = createCron({ time: '* * * * *', command: 'foo:bar' });
  expect(cron.getChildEnv()).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '2',
  });
});

test('uvThreadpoolSize 为 system 时不写入 UV_THREADPOOL_SIZE', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { uvThreadpoolSize: 'system' },
  });
  expect(cron.getChildEnv()).toEqual({ MALLOC_ARENA_MAX: '2' });
});

test('mallocArenaMax 为 system 时不写入 MALLOC_ARENA_MAX', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { mallocArenaMax: 'system' },
  });
  expect(cron.getChildEnv()).toEqual({ UV_THREADPOOL_SIZE: '2' });
});

test('uvThreadpoolSize 与 mallocArenaMax 都为 system 时不写入环境变量', () => {
  const cron = createCron({
    time: '* * * * *',
    command: 'foo:bar',
    child: { uvThreadpoolSize: 'system', mallocArenaMax: 'system' },
  });
  expect(cron.getChildEnv()).toEqual({});
});

test('非法数字 maxOldSpaceSize 在构造时拒绝', () => {
  for (const size of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(() =>
      createCron({
        time: '* * * * *',
        command: 'foo:bar',
        child: { maxOldSpaceSize: size },
      }),
    ).toThrow(
      `定时任务 foo:bar 的 maxOldSpaceSize 无效：${String(size)}（必须是大于 0 的整数，单位 MiB）`,
    );
  }
});

test('非法百分比 maxOldSpaceSize 在构造时拒绝', () => {
  for (const size of [
    '0%',
    '-1%',
    '100.1%',
    '101%',
    '20',
    '20%%',
    '%',
    ' 20%',
    '20% ',
    'abc%',
    '',
  ]) {
    expect(() =>
      createCron({
        time: '* * * * *',
        command: 'foo:bar',
        child: { maxOldSpaceSize: size as `${number}%` },
      }),
    ).toThrow(
      `定时任务 foo:bar 的 maxOldSpaceSize 无效：${size}（百分比必须大于 0 且不超过 100，例如 20%）`,
    );
  }
});

test('非法 uvThreadpoolSize 在构造时拒绝', () => {
  for (const size of [0, -1, 1.5, 1025, Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(() =>
      createCron({
        time: '* * * * *',
        command: 'foo:bar',
        child: { uvThreadpoolSize: size },
      }),
    ).toThrow(
      `定时任务 foo:bar 的 uvThreadpoolSize 无效：${String(size)}（必须是 1 到 1024 的整数，或 'system'）`,
    );
  }
});

test('cron() 在构造时拒绝非法 uvThreadpoolSize', () => {
  expect(() =>
    cron({
      time: '* * * * *',
      child: { uvThreadpoolSize: 0 },
    }),
  ).toThrow(
    "定时任务 cron 的 uvThreadpoolSize 无效：0（必须是 1 到 1024 的整数，或 'system'）",
  );
});

test('crons() 在构造时拒绝非法 uvThreadpoolSize', () => {
  expect(() =>
    crons({
      commanders: '',
      port: 9786,
      child: { uvThreadpoolSize: 1025 },
    }),
  ).toThrow(
    "定时任务 crons 的 uvThreadpoolSize 无效：1025（必须是 1 到 1024 的整数，或 'system'）",
  );
});

test('maxOldSpaceSize 合法时仍校验 uvThreadpoolSize', () => {
  expect(() =>
    createCron({
      time: '* * * * *',
      command: 'foo:bar',
      child: { maxOldSpaceSize: 128, uvThreadpoolSize: 0 },
    }),
  ).toThrow(
    "定时任务 foo:bar 的 uvThreadpoolSize 无效：0（必须是 1 到 1024 的整数，或 'system'）",
  );
});

test('非法 v8PoolSize 在构造时拒绝', () => {
  for (const size of [0, -1, 1.5, 17, 8192, Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(() =>
      createCron({
        time: '* * * * *',
        command: 'foo:bar',
        child: { v8PoolSize: size },
      }),
    ).toThrow(
      `定时任务 foo:bar 的 v8PoolSize 无效：${String(size)}（必须是 1 到 16 的整数，或 'system'）`,
    );
  }
});

test('非法 mallocArenaMax 在构造时拒绝', () => {
  for (const size of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    expect(() =>
      createCron({
        time: '* * * * *',
        command: 'foo:bar',
        child: { mallocArenaMax: size },
      }),
    ).toThrow(
      `定时任务 foo:bar 的 mallocArenaMax 无效：${String(size)}（必须是大于 0 的整数，或 'system'）`,
    );
  }
});

test('cron() 在构造时拒绝非法 v8PoolSize', () => {
  expect(() =>
    cron({
      time: '* * * * *',
      child: { v8PoolSize: 0 },
    }),
  ).toThrow("定时任务 cron 的 v8PoolSize 无效：0（必须是 1 到 16 的整数，或 'system'）");
});

test('crons() 在构造时拒绝超出上限的 v8PoolSize', () => {
  expect(() =>
    crons({
      commanders: '',
      port: 9786,
      child: { v8PoolSize: 17 },
    }),
  ).toThrow(
    "定时任务 crons 的 v8PoolSize 无效：17（必须是 1 到 16 的整数，或 'system'）",
  );
});

test('uvThreadpoolSize 合法时仍校验 mallocArenaMax', () => {
  expect(() =>
    createCron({
      time: '* * * * *',
      command: 'foo:bar',
      child: { uvThreadpoolSize: 2, mallocArenaMax: 0 },
    }),
  ).toThrow(
    "定时任务 foo:bar 的 mallocArenaMax 无效：0（必须是大于 0 的整数，或 'system'）",
  );
});

test('ChildOptions.assert 在未配置或空对象时通过', () => {
  expect(() => ChildOptions.assert(undefined, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({}, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({ maxOldSpaceSize: 128 }, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({ maxOldSpaceSize: '20%' }, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({ uvThreadpoolSize: 1 }, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({ uvThreadpoolSize: 2 }, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({ uvThreadpoolSize: 3 }, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({ uvThreadpoolSize: 1024 }, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({ v8PoolSize: 1 }, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({ v8PoolSize: 16 }, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({ mallocArenaMax: 1 }, 'foo:bar')).not.toThrow();
  expect(() => ChildOptions.assert({ mallocArenaMax: 2 }, 'foo:bar')).not.toThrow();
  expect(() =>
    ChildOptions.assert({ optimizeForSize: 'system' }, 'foo:bar'),
  ).not.toThrow();
  expect(() =>
    ChildOptions.assert({ uvThreadpoolSize: 'system' }, 'foo:bar'),
  ).not.toThrow();
  expect(() => ChildOptions.assert({ v8PoolSize: 'system' }, 'foo:bar')).not.toThrow();
  expect(() =>
    ChildOptions.assert({ mallocArenaMax: 'system' }, 'foo:bar'),
  ).not.toThrow();
});

test('cron() 与 crons() 接受 system', () => {
  expect(() =>
    cron({
      time: '* * * * *',
      child: {
        optimizeForSize: 'system',
        uvThreadpoolSize: 'system',
        v8PoolSize: 'system',
        mallocArenaMax: 'system',
      },
    }),
  ).not.toThrow();
  expect(() =>
    crons({
      commanders: '',
      port: 9786,
      child: {
        optimizeForSize: 'system',
        uvThreadpoolSize: 'system',
        v8PoolSize: 'system',
        mallocArenaMax: 'system',
      },
    }),
  ).not.toThrow();
});

test('非法字符串 child 参数在构造时拒绝', () => {
  expect(() =>
    createCron({
      time: '* * * * *',
      command: 'foo:bar',
      // @ts-expect-error 运行时仍拒绝非法字符串
      child: { uvThreadpoolSize: 'auto' },
    }),
  ).toThrow(
    "定时任务 foo:bar 的 uvThreadpoolSize 无效：auto（必须是 1 到 1024 的整数，或 'system'）",
  );
  expect(() =>
    createCron({
      time: '* * * * *',
      command: 'foo:bar',
      // @ts-expect-error 运行时仍拒绝非法字符串
      child: { v8PoolSize: 'auto' },
    }),
  ).toThrow(
    "定时任务 foo:bar 的 v8PoolSize 无效：auto（必须是 1 到 16 的整数，或 'system'）",
  );
  expect(() =>
    createCron({
      time: '* * * * *',
      command: 'foo:bar',
      // @ts-expect-error 运行时仍拒绝非法字符串
      child: { mallocArenaMax: 'auto' },
    }),
  ).toThrow(
    "定时任务 foo:bar 的 mallocArenaMax 无效：auto（必须是大于 0 的整数，或 'system'）",
  );
});

test('ChildOptions.toExecArgv 在未配置时默认注入 --optimize-for-size，不注入堆上限', () => {
  expect(ChildOptions.toExecArgv(undefined)).toEqual([
    '--optimize-for-size',
    '--v8-pool-size=1',
  ]);
  expect(ChildOptions.toExecArgv({})).toEqual([
    '--optimize-for-size',
    '--v8-pool-size=1',
  ]);
});

test('ChildOptions.toExecArgv 在设置 maxOldSpaceSize 时注入对应堆上限', () => {
  expect(ChildOptions.toExecArgv({ maxOldSpaceSize: 512 })).toEqual([
    '--optimize-for-size',
    '--max-old-space-size=512',
    '--v8-pool-size=1',
  ]);
  expect(ChildOptions.toExecArgv({ maxOldSpaceSize: '20%' })).toEqual([
    '--optimize-for-size',
    '--max-old-space-size-percentage=20',
    '--v8-pool-size=1',
  ]);
});

test('ChildOptions.toEnv 在未配置时默认写入 UV_THREADPOOL_SIZE=2 与 MALLOC_ARENA_MAX=2', () => {
  expect(ChildOptions.toEnv(undefined)).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '2',
  });
  expect(ChildOptions.toEnv({})).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '2',
  });
  expect(ChildOptions.toEnv({ uvThreadpoolSize: 4 })).toEqual({
    UV_THREADPOOL_SIZE: '4',
    MALLOC_ARENA_MAX: '2',
  });
  expect(ChildOptions.toEnv({ mallocArenaMax: 4 })).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '4',
  });
  expect(ChildOptions.toEnv({ uvThreadpoolSize: 'system' })).toEqual({
    MALLOC_ARENA_MAX: '2',
  });
  expect(ChildOptions.toEnv({ mallocArenaMax: 'system' })).toEqual({
    UV_THREADPOOL_SIZE: '2',
  });
  expect(
    ChildOptions.toEnv({ uvThreadpoolSize: 'system', mallocArenaMax: 'system' }),
  ).toEqual({});
});

test('ChildOptions.toExecArgv 在参数为 system 时不注入对应开关', () => {
  expect(ChildOptions.toExecArgv({ optimizeForSize: 'system' })).toEqual([
    '--v8-pool-size=1',
  ]);
  expect(ChildOptions.toExecArgv({ v8PoolSize: 'system' })).toEqual([
    '--optimize-for-size',
  ]);
  expect(
    ChildOptions.toExecArgv({
      optimizeForSize: 'system',
      v8PoolSize: 'system',
    }),
  ).toEqual([]);
});

test('ChildOptions 解析百分比：合法值返回数字，非法值返回 undefined', () => {
  expect(ChildOptions['readMaxOldSpaceSizePercentage']('20%')).toBe(20);
  expect(ChildOptions['readMaxOldSpaceSizePercentage']('12.5%')).toBe(12.5);
  expect(ChildOptions['readMaxOldSpaceSizePercentage']('0.5%')).toBe(0.5);
  expect(ChildOptions['readMaxOldSpaceSizePercentage']('100%')).toBe(100);
  for (const size of [
    '0%',
    '-1%',
    '100.1%',
    '101%',
    '20',
    '20%%',
    '%',
    ' 20%',
    '20% ',
    'abc%',
    '',
    'Infinity%',
    'NaN%',
  ]) {
    expect(ChildOptions['readMaxOldSpaceSizePercentage'](size)).toBeUndefined();
  }
});

test('collectCrontab 在双方都未设置 child 时默认注入 --optimize-for-size，不注入堆上限', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'),
      port: 1,
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--v8-pool-size=1',
  ]);
  expect(crontab[0]!.getChildEnv()).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '2',
  });
});

test('collectCrontab 应用 crons() 的 v8PoolSize', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'),
      port: 1,
      child: { v8PoolSize: 3 },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--v8-pool-size=3',
  ]);
});

test('collectCrontab 应用 crons() 的 mallocArenaMax', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'),
      port: 1,
      child: { mallocArenaMax: 4 },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildEnv()).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '4',
  });
});

test('collectCrontab 应用 crons() 的 system，不注入对应默认值', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'),
      port: 1,
      child: {
        optimizeForSize: 'system',
        uvThreadpoolSize: 'system',
        v8PoolSize: 'system',
        mallocArenaMax: 'system',
      },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([]);
  expect(crontab[0]!.getChildEnv()).toEqual({});
});

test('collectCrontab 用 cron() 的 system 覆盖 crons() 的默认参数', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'child-system.cmd.ts'),
      port: 1,
      child: {
        optimizeForSize: false,
        uvThreadpoolSize: 8,
        v8PoolSize: 4,
        mallocArenaMax: 4,
      },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([]);
  expect(crontab[0]!.getChildEnv()).toEqual({});
});

test('collectCrontab 应用 crons() 的 uvThreadpoolSize', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'),
      port: 1,
      child: { uvThreadpoolSize: 4 },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildEnv()).toEqual({
    UV_THREADPOOL_SIZE: '4',
    MALLOC_ARENA_MAX: '2',
  });
});

test('collectCrontab 用 cron() 的 uvThreadpoolSize 覆盖 crons() 的值', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'child-override.cmd.ts'),
      port: 1,
      child: { uvThreadpoolSize: 8 },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--no-optimize-for-size',
    '--v8-pool-size=1',
  ]);
  expect(crontab[0]!.getChildEnv()).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '2',
  });
});

test('collectCrontab 在 cron() 未覆盖时保留 crons() 的 optimizeForSize: false', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'),
      port: 1,
      child: { optimizeForSize: false },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--no-optimize-for-size',
    '--v8-pool-size=1',
  ]);
});

test('collectCrontab 用 cron() 的 optimizeForSize: true 覆盖 crons() 的 false', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'child-size.cmd.ts'),
      port: 1,
      child: { optimizeForSize: false },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size=192',
    '--v8-pool-size=1',
  ]);
});

test('collectCrontab 仅 cron() 设置 child 时使用任务侧配置', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'child-override.cmd.ts'),
      port: 1,
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--no-optimize-for-size',
    '--v8-pool-size=1',
  ]);
  expect(crontab[0]!.getChildEnv()).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '2',
  });
});

test('collectCrontab 应用 crons() 的 child', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'),
      port: 1,
      child: { optimizeForSize: true, maxOldSpaceSize: 512 },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size=512',
    '--v8-pool-size=1',
  ]);
});

test('collectCrontab 应用 crons() 的百分比 maxOldSpaceSize', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'),
      port: 1,
      child: { maxOldSpaceSize: '35%' },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size-percentage=35',
    '--v8-pool-size=1',
  ]);
});

test('collectCrontab 用 cron() 的 child 按字段覆盖 crons() 的 child', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'child-override.cmd.ts'),
      port: 1,
      child: { optimizeForSize: true, maxOldSpaceSize: 512 },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--no-optimize-for-size',
    '--max-old-space-size=512',
    '--v8-pool-size=1',
  ]);
  expect(crontab[0]!.getChildEnv()).toEqual({
    UV_THREADPOOL_SIZE: '2',
    MALLOC_ARENA_MAX: '2',
  });
});

test('collectCrontab 用 cron() 的百分比覆盖 crons() 的 MiB 上限', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'child-percentage.cmd.ts'),
      port: 1,
      child: { maxOldSpaceSize: 512 },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size-percentage=45',
    '--v8-pool-size=1',
  ]);
});

test('collectCrontab 用 cron() 的 MiB 上限覆盖 crons() 的百分比', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'child-size.cmd.ts'),
      port: 1,
      child: { maxOldSpaceSize: '70%', optimizeForSize: true },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size=192',
    '--v8-pool-size=1',
  ]);
});

test('collectCrontab 用 cron() 的 MiB 上限覆盖 crons() 的 MiB 上限', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'child-size.cmd.ts'),
      port: 1,
      child: { maxOldSpaceSize: 512 },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size=192',
    '--v8-pool-size=1',
  ]);
});

test('collectCrontab 在 crons() 传入非法 uvThreadpoolSize 时拒绝', async () => {
  await expect(
    collectCrontab(
      {
        commanders: join(testDir, 'mock', 'commanders', 'start.cmd.ts'),
        port: 1,
        child: { uvThreadpoolSize: 0 },
      },
      createTestConsoleLogger(),
    ),
  ).rejects.toThrow(
    "定时任务 schedule:m 的 uvThreadpoolSize 无效：0（必须是 1 到 1024 的整数，或 'system'）",
  );
});

test('collectCrontab 在 CronMiddleware 直接传入非法百分比时拒绝', async () => {
  await expect(
    collectCrontab(
      {
        commanders: join(testDir, 'mock', 'commanders', 'child-conflict.cmd.ts'),
        port: 1,
        child: { optimizeForSize: true },
      },
      createTestConsoleLogger(),
    ),
  ).rejects.toThrow(
    '定时任务 schedule:child-conflict 的 maxOldSpaceSize 无效：0%（百分比必须大于 0 且不超过 100，例如 20%）',
  );
});

test('collectCrontab 用 cron() 的百分比覆盖 crons() 的百分比', async () => {
  const crontab = await collectCrontab(
    {
      commanders: join(testDir, 'mock', 'commanders', 'child-percentage.cmd.ts'),
      port: 1,
      child: { maxOldSpaceSize: '80%' },
    },
    createTestConsoleLogger(),
  );
  expect(crontab).toHaveLength(1);
  expect(crontab[0]!.getChildExecArgv()).toEqual([
    '--optimize-for-size',
    '--max-old-space-size-percentage=45',
    '--v8-pool-size=1',
  ]);
});

const originalExecArgv = [...process.execArgv];
const originalUvThreadpoolSize = process.env['UV_THREADPOOL_SIZE'];
const originalMallocArenaMax = process.env['MALLOC_ARENA_MAX'];
let caseDir = '';

afterEach(() => {
  process.execArgv = [...originalExecArgv];
  if (originalUvThreadpoolSize === undefined) {
    delete process.env['UV_THREADPOOL_SIZE'];
  } else {
    process.env['UV_THREADPOOL_SIZE'] = originalUvThreadpoolSize;
  }
  if (originalMallocArenaMax === undefined) {
    delete process.env['MALLOC_ARENA_MAX'];
  } else {
    process.env['MALLOC_ARENA_MAX'] = originalMallocArenaMax;
  }
  if (caseDir) {
    rmSync(caseDir, { recursive: true, force: true });
    caseDir = '';
  }
});

async function runChildAndRead(scriptBody: string, cron: Cron): Promise<string> {
  caseDir = mkdtempSync(join(tmpdir(), 'aomex-cron-child-'));
  const outFile = join(caseDir, 'out.json');
  const script = join(caseDir, 'child.mjs');
  writeFileSync(
    script,
    `
    import { writeFileSync } from 'node:fs';
    ${scriptBody.replaceAll('__OUT__', JSON.stringify(outFile))}
    `,
  );
  const task = new Task(cron, 1, 2);
  // @ts-expect-error 测试替换入口文件
  task.filePath = script;
  await task.runChildProcess();
  return readFileSync(outFile, 'utf8');
}

test(
  'runChildProcess 把 child 参数追加到继承的 execArgv 之后',
  { timeout: 12_000 },
  async () => {
    process.execArgv = ['--no-warnings'];
    const cron = createCron({
      time: '* * * * *',
      command: 'foo:bar',
      child: { optimizeForSize: false, maxOldSpaceSize: 128 },
    });
    const raw = await runChildAndRead(
      `writeFileSync(__OUT__, JSON.stringify(process.execArgv));`,
      cron,
    );
    expect(JSON.parse(raw)).toEqual([
      '--no-warnings',
      '--no-optimize-for-size',
      '--max-old-space-size=128',
      '--v8-pool-size=1',
    ]);
  },
);

test(
  'runChildProcess 把百分比 maxOldSpaceSize 追加到继承的 execArgv 之后',
  { timeout: 12_000 },
  async () => {
    process.execArgv = ['--no-warnings'];
    const cron = createCron({
      time: '* * * * *',
      command: 'foo:bar',
      child: { maxOldSpaceSize: '55%' },
    });
    const raw = await runChildAndRead(
      `writeFileSync(__OUT__, JSON.stringify(process.execArgv));`,
      cron,
    );
    expect(JSON.parse(raw)).toEqual([
      '--no-warnings',
      '--optimize-for-size',
      '--max-old-space-size-percentage=55',
      '--v8-pool-size=1',
    ]);
  },
);

test(
  'runChildProcess 未配置 child 时继承 execArgv 并默认注入 --optimize-for-size，不注入堆上限',
  { timeout: 12_000 },
  async () => {
    process.execArgv = ['--no-warnings'];
    const cron = createCron({
      time: '* * * * *',
      command: 'foo:bar',
    });
    const raw = await runChildAndRead(
      `writeFileSync(__OUT__, JSON.stringify(process.execArgv));`,
      cron,
    );
    expect(JSON.parse(raw)).toEqual([
      '--no-warnings',
      '--optimize-for-size',
      '--v8-pool-size=1',
    ]);
  },
);

test(
  'runChildProcess 未配置 child 时默认写入 UV_THREADPOOL_SIZE=2',
  { timeout: 12_000 },
  async () => {
    process.env['UV_THREADPOOL_SIZE'] = '8';
    const cron = createCron({
      time: '* * * * *',
      command: 'foo:bar',
    });
    const raw = await runChildAndRead(
      `writeFileSync(__OUT__, JSON.stringify(process.env['UV_THREADPOOL_SIZE']));`,
      cron,
    );
    expect(JSON.parse(raw)).toBe('2');
  },
);

test(
  'runChildProcess 把 uvThreadpoolSize 写入子进程环境变量',
  { timeout: 12_000 },
  async () => {
    process.env['UV_THREADPOOL_SIZE'] = '8';
    const cron = createCron({
      time: '* * * * *',
      command: 'foo:bar',
      child: { uvThreadpoolSize: 2 },
    });
    const raw = await runChildAndRead(
      `writeFileSync(__OUT__, JSON.stringify(process.env['UV_THREADPOOL_SIZE']));`,
      cron,
    );
    expect(JSON.parse(raw)).toBe('2');
  },
);

test(
  'runChildProcess 未配置 child 时默认写入 MALLOC_ARENA_MAX=2',
  { timeout: 12_000 },
  async () => {
    process.env['MALLOC_ARENA_MAX'] = '8';
    const cron = createCron({
      time: '* * * * *',
      command: 'foo:bar',
    });
    const raw = await runChildAndRead(
      `writeFileSync(__OUT__, JSON.stringify(process.env['MALLOC_ARENA_MAX']));`,
      cron,
    );
    expect(JSON.parse(raw)).toBe('2');
  },
);

test(
  'runChildProcess 把 mallocArenaMax 写入子进程环境变量',
  { timeout: 12_000 },
  async () => {
    process.env['MALLOC_ARENA_MAX'] = '8';
    const cron = createCron({
      time: '* * * * *',
      command: 'foo:bar',
      child: { mallocArenaMax: 4 },
    });
    const raw = await runChildAndRead(
      `writeFileSync(__OUT__, JSON.stringify(process.env['MALLOC_ARENA_MAX']));`,
      cron,
    );
    expect(JSON.parse(raw)).toBe('4');
  },
);

test(
  'runChildProcess 在 execArgv 参数为 system 时不追加对应开关，并保留继承值',
  { timeout: 12_000 },
  async () => {
    process.execArgv = ['--no-warnings', '--v8-pool-size=4'];
    const cron = createCron({
      time: '* * * * *',
      command: 'foo:bar',
      child: {
        optimizeForSize: 'system',
        v8PoolSize: 'system',
      },
    });
    const raw = await runChildAndRead(
      `writeFileSync(__OUT__, JSON.stringify(process.execArgv));`,
      cron,
    );
    expect(JSON.parse(raw)).toEqual(['--no-warnings', '--v8-pool-size=4']);
  },
);

test(
  'runChildProcess 在 uvThreadpoolSize 为 system 时继承调度进程环境变量',
  { timeout: 12_000 },
  async () => {
    process.env['UV_THREADPOOL_SIZE'] = '8';
    const cron = createCron({
      time: '* * * * *',
      command: 'foo:bar',
      child: { uvThreadpoolSize: 'system' },
    });
    const raw = await runChildAndRead(
      `writeFileSync(__OUT__, JSON.stringify(process.env['UV_THREADPOOL_SIZE']));`,
      cron,
    );
    expect(JSON.parse(raw)).toBe('8');
  },
);

test(
  'runChildProcess 在 mallocArenaMax 为 system 时继承调度进程环境变量',
  { timeout: 12_000 },
  async () => {
    process.env['MALLOC_ARENA_MAX'] = '8';
    const cron = createCron({
      time: '* * * * *',
      command: 'foo:bar',
      child: { mallocArenaMax: 'system' },
    });
    const raw = await runChildAndRead(
      `writeFileSync(__OUT__, JSON.stringify(process.env['MALLOC_ARENA_MAX']));`,
      cron,
    );
    expect(JSON.parse(raw)).toBe('8');
  },
);
