import type { Caching } from '@aomex/cache';
import type { DurationInput } from '@aomex/common';
import type { GlobPathOptions } from '@aomex/internal-file-import';

export interface CronsOptions {
  commanders: GlobPathOptions;
  /**
   * 集群服务共享状态。组合根应 `const cache = new Caching(adapter)` 后传入；
   * 未传时默认内存适配器，只能约束当前进程
   */
  store?: Caching;
  /**
   * 服务端口，用于查看任务状态和停止定时任务。有效范围：`1-65535`
   */
  port: number;
}

export interface CronTimeObject {
  /**
   * 0-59
   */
  second?: string | number;
  /**
   * 0-59
   */
  minute?: string | number;
  /**
   * 0-23
   */
  hour?: string | number;
  /**
   * 1-31
   */
  dayOfMonth?: string | number;
  /**
   * 0-11
   */
  month?: string | number;
  /**
   * 0-6
   * - 周末: 0
   * - 周一: 1
   */
  dayOfWeek?: string | number;
}

export interface CronTimeString {
  /**
   * 如果想验证时间表达式，可访问 https://crontab.guru
   *
   * 类似 linux 下 cron 的时间格式，并支持秒级时间。必须是 **5 段**（分起）或 **6 段**（含秒）；
   * 更短的写法会被拒绝（cron-parser 会静默前补导致语义错乱）。
    ```
      ┌────────────── second (optional)
      │ ┌──────────── minute
      │ │ ┌────────── hour
      │ │ │ ┌──────── day of month
      │ │ │ │ ┌────── month
      │ │ │ │ │ ┌──── day of week
      │ │ │ │ │ │
     `* * * * * *`
    ```
  */
  time: string;
}

export type CronOptions = (CronTimeObject | CronTimeString) & {
  /**
   * 执行时附带的参数，使用`options`接收
   *
   * 例子：`['--hello', 'world', '-it', '-o', 'file.txt']`
   */
  args?: (string | number)[];
  /**
   * 允许同时执行的任务数量，如果允许不同时间点的任务重叠执行，可以设置 >1 的值。
   *
   * 默认值：`1`
   */
  concurrent?: number | 'infinity';
  /**
   * 当同时执行的任务数量达到设定的`concurrent`值，新产生的任务会被放进等待池，并不断尝试获得执行权，直到超时被丢弃。
   *
   * 可以是毫秒数，或带单位的时长，如 `10s`、`1m`。`0` 表示不等待。
   *
   * 默认值：`10s`
   *
   * 对于持续性任务`while (duration < 60_000) {...}`，我们不希望任务出现重叠。
   * 但是因业务逻辑复杂程度不同，循环（while）没办法总是在指定的时间范围内结束。
   * 任务一旦在新任务开始后才退出循环（while），就会导致新任务因并发检测失败而跳过执行。
   */
  waitingTimeout?: DurationInput;
  /**
   * 卡住超时。从子进程启动开始计算。`ctx.cron.isAlive()` 和 `ctx.cron.isCurrentEpoch()` 每次调用都从现在重新计算，返回值不影响续期。
   * 到点后先 `SIGTERM`，仍不退出则 `SIGKILL`。
   * 可以是毫秒数，或带单位的时长，如 `10m`、`1 hour`。必须大于 0。
   *
   * 不设置时自动限制：调度间隔小于 30 分钟则卡住超过 30 分钟才终止，否则在下次触发前 10 秒退出。
   * 抢到执行权时若已经进入这 10 秒，本轮放弃，不启动子进程，并立刻释放槽位。
   * 调用上述方法后若仍未设置，则从现在起按 30 分钟重新计算。
   */
  stuckTimeout?: DurationInput;
};

export type ServerWriteData =
  | {
      runningPIDs: string[];
    }
  | {
      runners: { pid: string; command: string; schedule: string }[];
    };
