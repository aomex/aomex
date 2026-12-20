import { scriptName, type ConsoleApp } from '@aomex/console';
import { Caching } from '@aomex/cache';
import { CacheMemoryAdapter } from '@aomex/cache/memory';
import { parseDuration } from '@aomex/internal-tools';
import type { CronsOptions, CronOptions } from './type';
import * as cronParser from 'cron-parser';
import { Task } from './task';
import { i18n } from '../i18n';
import { ChildOptions } from './child-options';
import { TELL_CHILD_STOP } from './constant';

export class Cron {
  public readonly cronExpression: cronParser.CronExpression;
  public readonly cronExpressionForNext: cronParser.CronExpression;
  public stopping = false;
  public handle: { timer: NodeJS.Timeout; resolve: (data: void) => void } | null = null;
  public runningLevel: number = 0;
  public readonly time: string;

  protected _time?: string;
  protected _seconds?: number[];
  protected _argv?: string[];
  protected _cache?: Caching;
  protected _tasks = new Set<Task>();
  protected readonly _globalCrontab: Cron[];
  /** 已解析成毫秒的 `stuckTimeout`。未设置时为 `undefined` */
  protected readonly _stuckTimeout?: number;
  /**
   * 未设置 `stuckTimeout` 时的下限，20 分钟。
   * 调度间隔更短时从子进程启动起算；`isAlive` / `isCurrentEpoch` 续期时从现在起算。
   */
  protected readonly minStuckTimeout = 1_200_000;

  constructor(
    protected readonly options: CronOptions &
      CronsOptions & { command: string; crontab: Cron[] },
    public readonly logger: ConsoleApp.Logger,
  ) {
    this._globalCrontab = options.crontab;
    ChildOptions.assert(options.child, options.command);
    if (options.stuckTimeout !== undefined) {
      const timeout = parseDuration(options.stuckTimeout);
      if (timeout <= 0) {
        throw new Error(
          i18n.t('invalid_stuck_timeout', {
            command: options.command,
            timeout: String(options.stuckTimeout),
          }),
        );
      }
      this._stuckTimeout = timeout;
    }
    const scheduleTime =
      'time' in options
        ? options.time
        : [
            options.second ?? '0',
            options.minute ?? '*',
            options.hour ?? '*',
            options.dayOfMonth ?? '*',
            options.month ?? '*',
            options.dayOfWeek ?? '*',
          ].join(' ');

    // cron-parser ≥5.10 会对 <5 段表达式从秒位前补，语义会完全跑偏（如 `*/2` → `0 * * * * */2`）
    if ('time' in options) {
      const fieldCount = scheduleTime.trim().split(/\s+/).filter(Boolean).length;
      if (fieldCount < 5 || fieldCount > 6) {
        throw new Error(
          i18n.t('invalid_cron_time', { command: options.command, time: scheduleTime }),
        );
      }
    }

    try {
      this.cronExpression = cronParser.CronExpressionParser.parse(scheduleTime);
      this.cronExpressionForNext = cronParser.CronExpressionParser.parse(scheduleTime);
    } catch {
      throw new Error(
        i18n.t('invalid_cron_time', { command: options.command, time: scheduleTime }),
      );
    }
    this.time = this.cronExpression.stringify(true);
    // 提前消耗掉一个时间点。
    // 为啥不用 .next() + .prev() ？因为有bug。
    // https://github.com/harrisiirak/cron-parser/issues/378
    this.cronExpressionForNext.next();
  }

  public get command(): string {
    return this.options.command;
  }

  public get globalWinnerLevel() {
    let level = 0;
    for (const cron of this._globalCrontab) {
      level += cron.getPIDs().length;
    }
    return level;
  }

  public get globalRunningLevel() {
    let level = 0;
    for (const cron of this._globalCrontab) {
      level += cron.runningLevel;
    }
    return level;
  }

  public get concurrent(): number {
    let { concurrent = 1 } = this.options;
    if (concurrent === 'infinity') concurrent = Infinity;
    return Math.max(1, concurrent);
  }

  /** 已解析为毫秒。未设置时为 20 分钟 */
  public get stuckTimeout(): number {
    return this._stuckTimeout ?? this.minStuckTimeout;
  }

  get cache(): Caching {
    return (this._cache ??= this.options.store ?? new Caching(new CacheMemoryAdapter()));
  }

  public get argv(): string[] {
    return (this._argv ??= [this.options.command, ...(this.options.args || [])].map(
      String,
    ));
  }

  getPIDs(): string[] {
    return [...this._tasks].map((task) => task.pid).filter((pid) => pid !== undefined);
  }

  async start(): Promise<void> {
    if (!this.cronExpression.hasNext()) return;
    const currentTime = this.cronExpression.next().getTime();
    const nextTime = this.cronExpressionForNext.next().getTime();

    while (true) {
      /**
       * setTimeout的最大延时值是 `2^31-1`(约为24.85天) ，超过这个值会被立即执行。
       * 拆分延时值可让执行时机更精确。
       */
      const delta = Math.min(900_000, currentTime - Date.now());
      await this.delay(delta);
      if (this.stopping) return;
      if (currentTime - Date.now() <= 0) {
        // 不要使用`await`语法，因为需要立即进入下一个循环
        ++this.runningLevel;
        const task = new Task(this, currentTime, nextTime);
        this._tasks.add(task);
        task
          .consume()
          .catch((error) => {
            this.logger.error(
              error,
              i18n.t('task_round_failed', { command: this.argv.join(' ') }),
            );
          })
          .finally(() => {
            this._tasks.delete(task);
            --this.runningLevel;
          });
        break;
      }
    }

    return this.start();
  }

  delay(delta: number) {
    const { promise, resolve } = Promise.withResolvers();
    const timer = setTimeout(() => {
      this.handle = null;
      resolve(undefined);
    }, delta);
    this.handle = { timer, resolve };
    return promise;
  }

  stop() {
    this.stopping = true;
    if (this.handle) {
      clearTimeout(this.handle.timer);
      this.handle.resolve();
    }
    // 延迟结束，这样cron:stop终端能看到半永久运行的任务。
    // 同时能大概率防止排队中的任务获得执行权。
    setTimeout(() => {
      this._tasks.forEach((task) => {
        task.sendToChild(TELL_CHILD_STOP);
      });
    }, 1_000);
  }

  toString(): string {
    return [
      this.time,
      scriptName,
      ...this.argv.map((value) => (value.includes(' ') ? `"${value}"` : value)),
    ].join(' ');
  }

  toJSON() {
    return {
      command: this.command,
      time: this.time,
      argv: this.argv,
      concurrent: this.concurrent,
    };
  }

  /**
   * 子进程要追加的 Node 启动参数。放在继承来的 `process.execArgv` 之后，后者覆盖前者。
   *
   * `optimizeForSize` 默认 `true`；`maxOldSpaceSize` 不设置则不注入；
   * `v8PoolSize` 默认 `1`。
   * 有默认值的参数设为 `'system'` 时不注入对应开关。
   */
  getChildExecArgv(): string[] {
    return ChildOptions.toExecArgv(this.options.child);
  }

  /**
   * 子进程要覆盖的环境变量。写在继承来的 `process.env` 之后，后者覆盖前者。
   *
   * `uvThreadpoolSize` 默认 `2`；`mallocArenaMax` 默认 `2`。
   * 设为 `'system'` 时不写入对应环境变量。
   */
  getChildEnv(): { UV_THREADPOOL_SIZE?: string; MALLOC_ARENA_MAX?: string } {
    return ChildOptions.toEnv(this.options.child);
  }
}
