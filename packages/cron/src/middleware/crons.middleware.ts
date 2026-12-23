import { compose, middleware } from '@aomex/common';
import type { ConsoleMiddleware } from '@aomex/console';
import type { CronsOptions } from '../lib/type';
import { ChildOptions } from '../lib/child-options';
import {
  COMMAND_CRON_EJECT,
  COMMAND_CRON_START,
  COMMAND_CRON_STATS,
  COMMAND_CRON_STOP,
} from '../lib/constant';

export const crons = (opts: CronsOptions): ConsoleMiddleware => {
  ChildOptions.assert(opts.child, 'crons');

  /** help / 未知指令推荐需要完整指令列表，此时加载全部 cron 中间件 */
  const loadAll = async (): Promise<ConsoleMiddleware[]> => {
    const [{ start }, { eject }, { stop }, { stats }] = await Promise.all([
      import('./start.middleware'),
      import('./eject.middleware'),
      import('./stop.middleware'),
      import('./stats.middleware'),
    ]);
    return [start(opts), eject(opts), stop(opts), stats(opts)];
  };

  return middleware.console({
    fn: async (ctx, next) => {
      // 任务子进程跑的是业务指令，不能在这里拉起调度模块
      switch (ctx.input.command) {
        case COMMAND_CRON_START: {
          const { start } = await import('./start.middleware');
          await compose([start(opts)])(ctx, next);
          return;
        }
        case COMMAND_CRON_EJECT: {
          const { eject } = await import('./eject.middleware');
          await compose([eject(opts)])(ctx, next);
          return;
        }
        case COMMAND_CRON_STOP: {
          const { stop } = await import('./stop.middleware');
          await compose([stop(opts)])(ctx, next);
          return;
        }
        case COMMAND_CRON_STATS: {
          const { stats } = await import('./stats.middleware');
          await compose([stats(opts)])(ctx, next);
          return;
        }
        default:
          return next();
      }
    },
    help: {
      async onDocument(_, { children }) {
        await children(await loadAll());
      },
      async postDocument(_, { children }) {
        await children(await loadAll());
      },
    },
  });
};
