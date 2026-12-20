import type { Caching } from '@aomex/cache';
import type { DurationInput } from '@aomex/common';
import type { GlobPathOptions } from '@aomex/internal-file-import';

/**
 * 任务子进程的 Node 启动参数与环境变量。只作用于 `spawn` 出来的子进程，不影响 `cron:start` 调度进程。
 *
 * `cron()` 里同名字段按项覆盖这里的值。
 */
export interface CronChildOptions {
  /**
   * 对应 Node 参数：`--optimize-for-size` / `--no-optimize-for-size`。
   *
   * 作用：打开后，V8 优先缩小代码与堆相关开销（降低 GC 阈值并在空闲时更积极收缩堆空间），并把新生代半空间上限固定为 `1` MiB，执行速度会下降。
   *
   * Node 默认：关闭，即 `--no-optimize-for-size`。
   *
   * 本库默认：`true`，给子进程注入 `--optimize-for-size`。
   * 单机并行多个定时任务子进程时，压低单进程常驻内存（积少成多以提高任务密度）比单次执行速度更重要。
   *
   * 调整建议：
   * - 默认保持 `true`
   * - 个别任务属于 CPU 密集型、包含大量复杂计算/正则或对单次执行耗时敏感：设为 `false`，注入 `--no-optimize-for-size`
   * - 不使用本库默认值：设为 `'system'`，不注入该开关；调度进程若已带对应参数，子进程仍会继承
   */
  optimizeForSize?: boolean | 'system';

  /**
   * 对应 Node 参数：
   * - 数字：`--max-old-space-size`，单位 MiB，必须是大于 0 的整数
   * - `'20%'` 这种字符串：`--max-old-space-size-percentage`，百分比必须大于 0 且不超过 100
   *
   * 作用：限制 V8 老生代堆上限。该值只卡住最大可用堆，进程按实际使用量占用内存。
   * 两个开关同时出现时，百分比优先生效。
   *
   * Node 默认：按可用内存自动估算。在 Node.js 26+ 的 64 位环境下，中等内存机器
   * 默认上限已放宽至可用内存的一半（最高 4 GiB）；更高配置机器上也通常给到 4 GiB。
   *
   * 本库默认：不设置。不注入堆上限参数，沿用 Node 的自动估算；
   * 调度进程若已带 `--max-old-space-size` 或 `--max-old-space-size-percentage`，子进程仍会继承。
   * 固定 MiB 无法同时适配小容器和大内存机器，百分比又容易在大机器上放得过宽，所以默认交给 Node。
   *
   * 调整建议：
   * - 默认保持不设置（在单机高密度并行多个子进程时，强烈建议显式配置上限，防止单个异常涨堆进程吃光整机内存）
   * - 容器或小内存机器：按容器内存设 MiB，并给堆外内存留余量，例如 1 GiB 容器用 `512`
   * - 多任务并行或大内存机器：按「单任务峰值 × 并发子进程数」预留余量后设固定 MiB（如 `256` ~ `512`）或 `'10%'` ~ `'15%'`
   * - 任务本身就要吃很多堆：提高到 `'50%'` 以上，或设成更大的 MiB
   */
  maxOldSpaceSize?: number | `${number}%`;

  /**
   * 对应 Node 参数：环境变量 `UV_THREADPOOL_SIZE`。
   *
   * 作用：设置 libuv 线程池大小。异步 `fs`、`dns.lookup()`、`zlib` 和部分异步 crypto 会用到该线程池。
   * HTTP / TCP 本身不走这个池。必须在线程池初始化前设置，因此只在 `spawn` 时写入子进程环境变量，
   * 并覆盖调度进程继承来的同名环境变量。
   *
   * Node / libuv 默认：`4`。合法范围是 `1` 到 `1024` 的整数。
   *
   * 本库默认：`2`。定时任务里这类异步调用通常并发不高，每个子进程少 2 条线程，多任务并行时能显著减少线程栈与上下文开销。
   *
   * 调整建议：
   * - 默认保持 `2`
   * - 任务里经常同时做多次文件读写、压缩、异步 crypto 或 `dns.lookup()`：改成 `4`
   * - 并发明显高于 4：按实际并发加到 `8` 或更高，但不要超过 `1024`
   * - 不使用本库默认值：设为 `'system'`，不覆盖 `UV_THREADPOOL_SIZE`；调度进程若已设置该环境变量，子进程仍会继承
   */
  uvThreadpoolSize?: number | 'system';

  /**
   * 对应 Node 参数：`--v8-pool-size`。
   *
   * 作用：设置 V8 后台线程池大小，用于并发编译、后台并行垃圾回收标记等任务。
   * 数字必须是 `1` 到 `16` 的整数。
   *
   * Node 默认：`4`。只有显式设为 `0` 时，才按可用并行度自动估算。
   *
   * 本库默认：`1`，给子进程注入 `--v8-pool-size=1`。
   * 同时运行多个长期驻留的定时任务子进程时，锁死为 `1` 既能累加节省多进程后台线程栈，
   * 又能避免大量 V8 后台线程互相争抢 CPU 核心。
   *
   * 调整建议：
   * - 默认保持 `1`
   * - 启动时要编译大量模块、或单次批处理高吞吐明显卡在后台编译/GC：改成 `2` 或 `4`
   * - 不使用本库默认值：设为 `'system'`，不注入该开关；调度进程若已带 `--v8-pool-size`，子进程仍会继承
   */
  v8PoolSize?: number | 'system';

  /**
   * 对应 Node 参数：环境变量 `MALLOC_ARENA_MAX`。
   *
   * 作用：限制 glibc malloc 的独立内存分配区（arena）数量。arena 越多，多线程分配争用越少，
   * 但空闲内存越难合并归还给系统，长期运行下极易把 RSS 抬高。
   * 必须在首次分配前设置，因此只在 `spawn` 时写入子进程环境变量，并覆盖调度进程继承来的同名环境变量。
   * 非 glibc 环境（如 Alpine musl、macOS、Windows）写入后通常无效果且不会报错。
   *
   * glibc 默认：不设该变量，或值为 `0`，表示不设硬上限；64 位下实际上限通常是 CPU 核数的 8 倍。
   * 本库只接受大于 `0` 的整数。
   *
   * 本库默认：`2`。在长期高密度运行多个子进程时，限制 arena 能有效防止 glibc 内存碎片把整机物理内存慢慢吃满。
   *
   * 调整建议：
   * - Linux glibc 环境保持默认 `2`
   * - 任务里开了很多 `worker_threads`，并且原生分配明显变慢：改成 `4` 或接近工作线程数
   * - Alpine、macOS 等非 glibc 环境：改这个值通常没有收益，可保持默认
   * - 不使用本库默认值：设为 `'system'`，不覆盖 `MALLOC_ARENA_MAX`；调度进程若已设置该环境变量，子进程仍会继承
   */
  mallocArenaMax?: number | 'system';
}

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
  /**
   * 任务子进程的 Node 启动参数。可被单个 `cron()` 的 `child` 按字段覆盖。
   */
  child?: CronChildOptions;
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
   *
   * 达到上限时，新任务最多等待 1 分钟以获得执行权；到达下次触发后不再等待。
   * 对于持续性任务`while (duration < 60_000) {...}`，我们不希望任务出现重叠。
   * 但是因业务逻辑复杂程度不同，循环（while）没办法总是在指定的时间范围内结束。
   * 任务一旦在新任务开始后才退出循环（while），就会导致新任务因并发检测失败而跳过执行。
   * 已经占到执行槽则立刻释放，周期计数不退还。
   */
  concurrent?: number | 'infinity';
  /**
   * 卡住超时。从子进程启动开始计算。`ctx.cron.isAlive()` 和 `ctx.cron.isCurrentEpoch()` 每次调用都从现在重新计算，返回值不影响续期。
   * 到点后先 `SIGTERM`，仍不退出则 `SIGKILL`。
   * 可以是毫秒数，或带单位的时长，如 `10m`、`1 hour`。必须大于 0。
   *
   * 不设置时自动限制：调度间隔小于 20 分钟则卡住超过 20 分钟才终止，否则在下次触发前先要求停止，到达下次触发时仍未退出则强制终止。
   * 调用上述方法后若仍未设置，则从现在起按 20 分钟重新计算。
   */
  stuckTimeout?: DurationInput;
  /**
   * 本任务子进程的 Node 启动参数。按字段覆盖 `crons()` 的 `child`。
   */
  child?: CronChildOptions;
};

export type ServerWriteData =
  | {
      runningPIDs: string[];
    }
  | {
      runners: { pid: string; command: string; schedule: string }[];
    };
