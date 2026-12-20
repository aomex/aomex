import { ConsoleMiddleware } from '@aomex/console';
import type { CronOptions } from '../lib/type';
import { ChildOptions } from '../lib/child-options';
import {
  ENV_CRON,
  ENV_CRON_EXECUTION_TIME,
  ENV_CRON_NEXT_SCHEDULE_TIME,
  ENV_CRON_SCHEDULE_TIME,
  TELL_CHILD_REJECT,
  TELL_CHILD_RESOLVE,
  TELL_CHILD_STOP,
  TELL_PARENT_INIT,
  TELL_PARENT_ENDED,
  TELL_PARENT_RENEW,
} from '../lib/constant';

export interface CropProps {
  readonly cron: {
    /**
     * 计划执行的时间
     */
    scheduleTime: Date;
    /**
     * 最终执行的时间
     */
    executionTime: Date;
    /**
     * 下一个时间点计划执行的时间
     */
    nextScheduleTime: Date;
    /**
     * 是否可以持续执行任务，一般用于while循环不需要间断的逻辑。手动执行`aomex cron:stop`之后，返回值为`false`。
     * 每次调用都把卡住倒计时从现在重新计算，返回值不影响续期。
     *
     * ```
     * commander.create('schedule', {
     *   mount: [cron({
     *     minute: '*',
     *   })],
     *   action: async (ctx) => {
     *     while (ctx.cron.isAlive()) {
     *       // 逻辑...
     *     }
     *   }
     * });
     * ```
     */
    isAlive: () => boolean;
    /**
     * 是否仍处于触发当前任务的时间段，即下一次任务还没出发。判断方式：`nextScheduleTime > now`。
     * 每次调用都把卡住倒计时从现在重新计算，返回值不影响续期。
     */
    isCurrentEpoch: () => boolean;
  };
}

export class CronMiddleware extends ConsoleMiddleware<CropProps> {
  constructor(protected readonly options: CronOptions) {
    super(async (ctx, next) => {
      if (process.env[ENV_CRON] === '1') {
        let alive = true;
        const { promise: init, resolve } = Promise.withResolvers();
        /**
         * 父进程断开时 `process.send` 返回 false，并异步抛出 `ERR_IPC_CHANNEL_CLOSED`
         *（无 callback 时变成 process 的 `error` 事件）。必须带 callback 吞掉，
         * 同步 try/catch 拦不住。
         */
        const sendToParent = (message: string) => {
          // 无 IPC 时为 undefined；仅在明确已断开时跳过
          if (process.connected === false) return;
          process.send?.(message, () => {});
        };
        const onInitOrStop = (message: string) => {
          switch (message) {
            case TELL_CHILD_RESOLVE:
              alive = true;
              resolve(undefined);
              break;
            case TELL_CHILD_REJECT:
              alive = false;
              resolve(undefined);
              break;
            case TELL_CHILD_STOP:
              alive = false;
              break;
          }
        };
        const onDisconnect = () => {
          alive = false;
          // 与 TELL_CHILD_REJECT 一致：握手未完成时也要解开 init，否则 finally 永不执行
          resolve(undefined);
        };
        process.on('message', onInitOrStop);
        process.on('disconnect', onDisconnect);
        sendToParent(TELL_PARENT_INIT);

        const nextTime = new Date(process.env[ENV_CRON_NEXT_SCHEDULE_TIME]!);
        const renewStuckDeadline = () => {
          sendToParent(TELL_PARENT_RENEW);
        };
        ctx.cron = {
          executionTime: new Date(process.env[ENV_CRON_EXECUTION_TIME]!),
          scheduleTime: new Date(process.env[ENV_CRON_SCHEDULE_TIME]!),
          nextScheduleTime: nextTime,
          isAlive: () => {
            renewStuckDeadline();
            return alive;
          },
          isCurrentEpoch: () => {
            renewStuckDeadline();
            return nextTime.getTime() > Date.now();
          },
        };

        try {
          await init;
          await next();
        } finally {
          process.removeListener('message', onInitOrStop);
          process.removeListener('disconnect', onDisconnect);
          sendToParent(TELL_PARENT_ENDED);
        }
      } else {
        const now = new Date();
        ctx.cron = {
          executionTime: now,
          scheduleTime: now,
          nextScheduleTime: now,
          isAlive: () => true,
          isCurrentEpoch: () => true,
        };
        return next();
      }
    });
  }
}

/**
 * 收集定时任务
 *
 * 如果传递字符串，则为cron时间表达式（支持秒）。如：`1-10,20 * * * *`
 */
export const cron = (options: CronOptions | string): CronMiddleware => {
  const resolved = typeof options === 'string' ? { time: options } : options;
  ChildOptions.assert(resolved.child, 'cron');
  return new CronMiddleware(resolved);
};
