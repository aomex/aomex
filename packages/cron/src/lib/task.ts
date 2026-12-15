import { sleep } from '@aomex/internal-tools';
import prettyMilliseconds from 'pretty-ms';
import type { Cron } from './cron';
import { ChildProcess, spawn } from 'node:child_process';
import {
  ENV_CRON,
  ENV_CRON_EXECUTION_TIME,
  ENV_CRON_NEXT_SCHEDULE_TIME,
  ENV_CRON_SCHEDULE_TIME,
  TELL_CHILD_REJECT,
  TELL_CHILD_RESOLVE,
  TELL_CHILD_STOP,
  TELL_PARENT_ENDED,
  TELL_PARENT_RENEW,
  TELL_PARENT_INIT,
} from './constant';
import { randomBytes } from 'node:crypto';
import { i18n } from '../i18n';
import { releaseSlotFlow, renewSlotFlow } from '../scripts/slot-flows';

export class Task {
  child: ChildProcess | null = null;
  readonly concurrentKey: string;
  protected readonly filePath: string;
  protected readonly execArgv: string[];
  /**
   * 并发锁定时间。非正常退出时要等20分钟才释放，正常情况下任务执行完就会立即释放。
   * 之所以要设置这么长，是为了防止服务器卡顿时，容易造成任务双跑问题
   */
  protected readonly concurrentExpireDuration: number = 1200_000;
  /**
   * 子进程上报结束后仍未退出，超过该时间先发 SIGTERM，再过 {@link stuckKillGrace} 后 SIGKILL。
   */
  protected readonly forceKillTimeout: number = 30_000;
  /**
   * 调度间隔达到 {@link Cron.minStuckTimeout} 时，在下次触发前提前退出。
   * `waitingTimeout + 5s` 从 {@link ping} 起算，只保证本轮至少独占这么久；跑到提前退出点时这段时间已经结束。
   * 10 秒留给进程退出和缓存往返，以便下一次触发拿到槽位。
   */
  protected readonly stuckExitLead: number = 10_000;
  /**
   * 到达退出时间前先发 SIGTERM，到点仍未退出再 SIGKILL。
   */
  protected readonly stuckKillGrace: number = 1_000;
  /**
   * 槽位租约续期间隔。过短会频繁打存储，过长则发现抢占更晚。
   * 60 秒配合 {@link concurrentExpireDuration} 足够。
   */
  protected readonly leaseCheckInterval = 60_000;

  constructor(
    readonly cron: Cron,
    readonly currentTimestamp: number,
    readonly nextTimestamp: number,
  ) {
    this.concurrentKey = `aomex-cron|v:${cron.argv}|t:${cron.time}|s:1|c:${cron.concurrent}`;
    this.filePath = process.argv[1]!;
    // 与调度进程同一套启动参数；--config-file / --env-file 等由用户 scripts 提供并经此继承
    this.execArgv = [...process.execArgv];
  }

  get pid(): string | undefined {
    return this.child?.pid?.toString();
  }

  async consume() {
    const result = await this.win();
    if (result === 'lose') return;
    const pong = this.ping(result.slot, result.token);
    try {
      await this.runChildProcess();
    } finally {
      await pong();
    }
  }

  async runChildProcess() {
    if (this.child) return;
    const { argv } = this.cron;
    const { promise, resolve } = Promise.withResolvers();
    const childProcess = spawn(
      process.argv0,
      [...this.execArgv, this.filePath, ...argv],
      {
        cwd: process.cwd(),
        env: {
          ...process.env,
          [ENV_CRON]: '1',
          [ENV_CRON_SCHEDULE_TIME]: new Date(this.currentTimestamp).toISOString(),
          [ENV_CRON_EXECUTION_TIME]: new Date().toISOString(),
          [ENV_CRON_NEXT_SCHEDULE_TIME]: new Date(this.nextTimestamp).toISOString(),
        },
        stdio: ['inherit', 'inherit', 'inherit', 'ipc'],
      },
    );
    this.child = childProcess;

    childProcess.on('close', resolve);
    childProcess.on('exit', resolve);
    childProcess.on('error', resolve);

    let cancelDeadline = this.armStuckDeadline(childProcess, this.getStuckDeadline());
    childProcess.on('message', (message: string) => {
      if (message === TELL_PARENT_INIT) {
        this.sendToChild(this.cron.stopping ? TELL_CHILD_REJECT : TELL_CHILD_RESOLVE);
      }
      if (message === TELL_PARENT_RENEW) {
        cancelDeadline();
        cancelDeadline = this.armStuckDeadline(childProcess, this.cron.stuckTimeout);
      }
      if (message === TELL_PARENT_ENDED) {
        // 业务已结束，但进程可能还占着事件循环。改等退出，到点再强制终止。
        cancelDeadline();
        cancelDeadline = this.armKillDeadline(
          childProcess,
          this.forceKillTimeout + this.stuckKillGrace,
          () => {
            this.cron.logger.warn(
              i18n.t('task_not_exited', {
                command: this.cron.argv.join(' '),
              }),
            );
          },
        );
      }
    });

    await promise.finally(() => {
      this.child = null;
      cancelDeadline();
    });
  }

  getWaitingTimeout() {
    return this.cron.getWaitingTimeout(this.nextTimestamp - this.currentTimestamp);
  }

  async win(): Promise<{ slot: string; token: string } | 'lose'> {
    const { cache, globalRunningLevel, globalWinnerLevel } = this.cron;
    const waitingTimeout = this.getWaitingTimeout();
    const startTime = Date.now();
    const token = `${process.pid}:${Date.now()}:${randomBytes(16).toString('hex')}`;
    const maxConcurrent = Math.min(this.cron.concurrent, 65535);
    const waitingLevel = Math.max(0, globalRunningLevel - globalWinnerLevel);

    // 服务器正在执行的任务越多，竞争资格就越小，优先让任务更少的服务器先获得执行权。
    // 轮到时排队次数(while循环次数)会减少，是合理的。
    await sleep(globalWinnerLevel * 20);
    // 正在竞争的任务，要有一定的间隔，防止同一时间大批量并发访问存储服务
    await sleep(waitingLevel * 5);

    while (true) {
      for (let i = 0; i < maxConcurrent; ++i) {
        if (this.cron.stopping) return 'lose';
        if (this.getStuckDeadline() <= 0) return 'lose';
        const slot = `${this.concurrentKey}|slot:${i}`;
        const win = await cache.setNX(slot, token, this.concurrentExpireDuration);
        if (!win) {
          await sleep(5);
          continue;
        }
        if (this.getStuckDeadline() <= 0) {
          await this.releaseSlot(slot, token);
          return 'lose';
        }
        return { slot, token };
      }

      if (waitingTimeout <= 0) return 'lose';
      if (Date.now() - startTime >= waitingTimeout) return 'lose';
      await sleep(500);
      continue;
    }
  }

  ping(slot: string, token: string) {
    const cache = this.cron.cache;
    let isStopped = false;

    const checkTask = async () => {
      let shouldContinue = true;
      if (isStopped) return;

      try {
        // compareAndSet：token 仍是自己才续期，避免 get→expire 窗口续到别人的槽
        // atomic 对布尔 return 编码为 "true" / "false"
        const renewed =
          (await cache.atomic(
            renewSlotFlow,
            { slot },
            {
              token: cache['encodeValue'](token),
              px: this.concurrentExpireDuration,
            },
          )) === 'true';
        if (renewed) return;

        if (isStopped) return;

        // 任务被抢了，开始清理当前进程，防止双跑
        this.sendToChild(TELL_CHILD_STOP);
        await sleep(1_000);
        this.child?.kill();
        shouldContinue = false;
      } catch (error) {
        this.cron.logger.warn(
          error,
          i18n.t('task_lease_failed', { command: this.cron.argv.join(' ') }),
        );
      } finally {
        if (shouldContinue && !isStopped) {
          timer = setTimeout(checkTask, this.leaseCheckInterval);
        }
      }
    };

    let timer = setTimeout(checkTask, this.leaseCheckInterval);

    // 从现在起至少占槽 waitingTimeout + 5s。结束太快时，同一批还在排队的竞争者会拿到槽，把这一轮再跑一遍。
    // 多出的 5 秒留给排队循环和存储往返。
    const mustAfterWaitingTimeout = new Promise((resolve) => {
      sleep(this.getWaitingTimeout() + 5_000).then(resolve);
    });

    return async () => {
      isStopped = true;
      clearTimeout(timer);
      await mustAfterWaitingTimeout;
      await this.releaseSlot(slot, token);
    };
  }

  /**
   * 子进程已退出或 IPC 已关时，无 callback 的 `send` 会异步触发 `error`（`ERR_IPC_CHANNEL_CLOSED`）。
   * 带空 callback 吞掉该错误，避免冒泡成未处理异常。
   */
  sendToChild(message: string) {
    const child = this.child;
    if (!child || child.connected === false) return;
    child.send(message, () => {});
  }

  /** 只释放属于自己的槽位（compareAndDel，token 不一致则不动）。 */
  protected async releaseSlot(slot: string, token: string) {
    const cache = this.cron.cache;
    await cache.atomic(releaseSlotFlow, { slot }, { token: cache['encodeValue'](token) });
  }

  /**
   * 返回从现在起还要多久必须退出，单位毫秒。
   * 设置了 `stuckTimeout` 时就是该时长。
   * 未设置时：间隔小于 20 分钟则为 20 分钟，否则为距下次触发再提前 10 秒。
   * 整 20 分钟的调度也提前退出，否则会卡到下一次触发，槽位来不及释放。
   * 返回值小于等于 0 表示已经到了提前退出点，本轮不应再启动。
   */
  protected getStuckDeadline(): number {
    const configured = this.cron['_stuckTimeout'];
    if (configured !== undefined) return configured;
    const interval = this.nextTimestamp - this.currentTimestamp;
    if (interval < this.cron.stuckTimeout) return this.cron.stuckTimeout;
    return this.nextTimestamp - this.stuckExitLead - Date.now();
  }

  /**
   * 只负责到点终止。`isAlive` / `isCurrentEpoch` 会先取消再按续期重新计时。
   * 长等待由 {@link scheduleAt} 切片，避免 `setTimeout` 超过约 24.8 天立刻触发。
   */
  protected armStuckDeadline(childProcess: ChildProcess, timeout: number): () => void {
    const timeoutText = prettyMilliseconds(Math.max(0, timeout));
    return this.armKillDeadline(childProcess, timeout, () => {
      this.cron.logger.warn(
        i18n.t('task_stuck_timeout', {
          command: this.cron.argv.join(' '),
          timeout: timeoutText,
        }),
      );
    });
  }

  /**
   * `timeout` 是距 SIGKILL 的毫秒数，SIGTERM 提前 {@link stuckKillGrace}。
   * 调用方负责在真正退出前不要把任务标成结束。
   */
  protected armKillDeadline(
    childProcess: ChildProcess,
    timeout: number,
    onTerm: () => void,
  ): () => void {
    const deadline = Date.now() + timeout;
    let cancelled = false;
    const stillRunning = () =>
      childProcess.exitCode === null && childProcess.signalCode === null;
    const stopAt = (at: number, signal: NodeJS.Signals, before?: () => void) => {
      return this.scheduleAt(at, () => {
        if (cancelled || !stillRunning()) return;
        before?.();
        try {
          childProcess.kill(signal);
        } catch {
          // 进程已退出
        }
      });
    };

    const cancelTerm = stopAt(deadline - this.stuckKillGrace, 'SIGTERM', onTerm);
    const cancelKill = stopAt(deadline, 'SIGKILL');
    return () => {
      cancelled = true;
      cancelTerm();
      cancelKill();
    };
  }

  protected scheduleAt(at: number, fn: () => void): () => void {
    let timer: NodeJS.Timeout | undefined;
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      const delay = at - Date.now();
      if (delay <= 0) {
        fn();
        return;
      }
      timer = setTimeout(tick, Math.min(delay, 900_000));
    };
    timer = setTimeout(tick, 0);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }
}
