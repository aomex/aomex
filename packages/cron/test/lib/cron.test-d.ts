import { cron, crons } from '../../src';
import type { CronChildOptions, CronOptions, CronsOptions } from '../../src/lib/type';

{
  const timeOptions: CronOptions = { time: '* * * * *' };
  const objectOptions: CronOptions = { minute: '*', concurrent: 2, stuckTimeout: '10m' };
  cron(timeOptions);
  cron(objectOptions);
  cron({ time: '0 * * * *', concurrent: 'infinity', args: ['--foo', 1] });
  cron('* * * * *');
  cron({
    time: '* * * * *',
    child: { optimizeForSize: false, maxOldSpaceSize: 512 },
  });
  cron({
    time: '* * * * *',
    child: { maxOldSpaceSize: '50%' },
  });
  cron({ time: '* * * * *', child: { uvThreadpoolSize: 2 } });
  cron({ time: '* * * * *', child: { v8PoolSize: 1 } });
  cron({ time: '* * * * *', child: { v8PoolSize: 16 } });
  cron({ time: '* * * * *', child: { mallocArenaMax: 2 } });
  cron({ time: '* * * * *', child: { optimizeForSize: 'system' } });
  cron({ time: '* * * * *', child: { uvThreadpoolSize: 'system' } });
  cron({ time: '* * * * *', child: { v8PoolSize: 'system' } });
  cron({ time: '* * * * *', child: { mallocArenaMax: 'system' } });
  cron({ time: '* * * * *', child: {} });
}

{
  const child: CronChildOptions = {
    optimizeForSize: true,
    maxOldSpaceSize: 256,
    uvThreadpoolSize: 4,
    v8PoolSize: 1,
    mallocArenaMax: 2,
  };
  const percentageChild: CronChildOptions = {
    maxOldSpaceSize: '12.5%',
  };
  void percentageChild;
  const options: CronsOptions = {
    commanders: '',
    port: 9786,
    child,
  };
  crons(options);
  crons({ commanders: '', port: 9786, child: { maxOldSpaceSize: '100%' } });
  crons({ commanders: '', port: 9786, child: { uvThreadpoolSize: 1 } });
  crons({ commanders: '', port: 9786, child: { uvThreadpoolSize: 1024 } });
  crons({ commanders: '', port: 9786, child: { v8PoolSize: 1 } });
  crons({ commanders: '', port: 9786, child: { v8PoolSize: 16 } });
  crons({ commanders: '', port: 9786, child: { mallocArenaMax: 1 } });
  crons({
    commanders: '',
    port: 9786,
    child: {
      optimizeForSize: 'system',
      uvThreadpoolSize: 'system',
      v8PoolSize: 'system',
      mallocArenaMax: 'system',
    },
  });
  crons({ commanders: '', port: 9786, child: {} });
  crons({ commanders: '', port: 9786 });
}

{
  cron({
    time: '* * * * *',
    // @ts-expect-error waitingTimeout 不再对用户暴露
    waitingTimeout: 0,
  });
  cron({
    time: '* * * * *',
    // @ts-expect-error waitingTimeout 不再对用户暴露
    waitingTimeout: '1m',
  });
  cron({
    minute: '*',
    // @ts-expect-error waitingTimeout 不再对用户暴露
    waitingTimeout: 10_000,
  });
  // @ts-expect-error concurrent 只能是 number 或 infinity
  cron({ time: '* * * * *', concurrent: '2' });
  // @ts-expect-error stuckTimeout 须为时长
  cron({ time: '* * * * *', stuckTimeout: true });
  const extra: CronOptions = {
    time: '* * * * *',
    // @ts-expect-error 多余键 waitingTimeout
    waitingTimeout: 0,
  };
  void extra;
}

{
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error maxOldSpaceSize 不接受没有百分号的字符串
      maxOldSpaceSize: '512',
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error maxOldSpaceSize 不接受没有百分号的字符串
      maxOldSpaceSize: '50',
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error maxOldSpaceSizePercentage 已并入 maxOldSpaceSize
      maxOldSpaceSizePercentage: 50,
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error optimizeForSize 须为 boolean 或 'system'
      optimizeForSize: 1,
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error jitless 不再对用户暴露
      jitless: true,
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error uvThreadpoolSize 须为 number 或 'system'
      uvThreadpoolSize: '3',
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error uvThreadpoolSize 须为 number 或 'system'
      uvThreadpoolSize: true,
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error uvThreadpoolSize 不接受 null
      uvThreadpoolSize: null,
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error 不接受环境变量原名
      UV_THREADPOOL_SIZE: 3,
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error v8PoolSize 须为 number 或 'system'
      v8PoolSize: '1',
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error mallocArenaMax 须为 number 或 'system'
      mallocArenaMax: '2',
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error v8PoolSize 不接受 null
      v8PoolSize: null,
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error mallocArenaMax 不接受 null
      mallocArenaMax: null,
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error 不接受环境变量原名
      MALLOC_ARENA_MAX: 2,
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error 不接受未暴露的 Node 参数
      v8PoolSizePercentage: 1,
    },
  });
  crons({
    commanders: '',
    port: 9786,
    child: {
      // @ts-expect-error maxOldSpaceSize 须为 number 或百分比字符串
      maxOldSpaceSize: true,
    },
  });
  crons({
    commanders: '',
    port: 9786,
    child: {
      // @ts-expect-error maxOldSpaceSize 不接受没有百分号的字符串
      maxOldSpaceSize: '35',
    },
  });
  crons({
    commanders: '',
    port: 9786,
    child: {
      // @ts-expect-error jitless 不再对用户暴露
      jitless: false,
    },
  });
  crons({
    commanders: '',
    port: 9786,
    child: {
      // @ts-expect-error uvThreadpoolSize 须为 number 或 'system'
      uvThreadpoolSize: '4',
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error maxOldSpaceSize 不接受 null
      maxOldSpaceSize: null,
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error maxOldSpaceSize 不接受非数字百分比
      maxOldSpaceSize: 'abc%',
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error maxOldSpaceSize 不接受数组
      maxOldSpaceSize: [512],
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error optimizeForSize 不接受其它字符串
      optimizeForSize: 'true',
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error v8PoolSize 不接受其它字符串
      v8PoolSize: 'auto',
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error mallocArenaMax 不接受其它字符串
      mallocArenaMax: 'auto',
    },
  });
  cron({
    time: '* * * * *',
    child: {
      // @ts-expect-error maxOldSpaceSize 不接受 system
      maxOldSpaceSize: 'system',
    },
  });
  const extraChild: CronChildOptions = {
    // @ts-expect-error 多余键 liteMode
    liteMode: true,
  };
  void extraChild;
  const removedJitless: CronChildOptions = {
    // @ts-expect-error jitless 不再对用户暴露
    jitless: true,
  };
  void removedJitless;
  const removedSemiSpace: CronChildOptions = {
    // @ts-expect-error maxSemiSpaceSize 不再对用户暴露
    maxSemiSpaceSize: 2,
  };
  void removedSemiSpace;
}
