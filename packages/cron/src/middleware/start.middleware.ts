import { middleware, sleep } from '@aomex/common';
import { collectCrontab as collectCrontab } from '../lib/collect-crontab';
import type { CronsOptions, ServerWriteData } from '../lib/type';
import net, { Socket } from 'node:net';
import { i18n } from '../i18n';
import {
  COMMAND_CRON_START,
  COMMAND_CRON_STATS,
  COMMAND_CRON_STOP,
} from '../lib/constant';

export const start = (opts: CronsOptions) => {
  return middleware.console({
    fn: async (ctx, next) => {
      if (ctx.input.command !== COMMAND_CRON_START) return next();

      ctx.commandMatched = true;
      if (!Number.isInteger(opts.port) || opts.port < 1 || opts.port > 65535) {
        throw new Error(i18n.t('invalid_port', { port: opts.port }));
      }

      const crontab = await collectCrontab(opts, ctx.logger);
      const DELAY = 300;

      if (!crontab.length) return;

      const stopTasks = async (callback?: (remain: number) => void) => {
        crontab.forEach((cron) => cron.stop());
        let remain = crontab.length;
        await Promise.all(
          crontab.map((cron) => {
            const { promise, resolve } = Promise.withResolvers();
            const timer = setInterval(() => {
              if (!cron.runningLevel) {
                clearInterval(timer);
                resolve(void 0);
                callback?.(--remain);
              }
            }, DELAY);
            return promise;
          }),
        );
      };

      const collectRunners = () => {
        return crontab.reduce<{ pid: string; command: string; schedule: string }[]>(
          (carry, cron) =>
            carry.concat(
              cron.getPIDs().map((pid) => ({
                pid,
                command: cron.argv.join(' '),
                schedule: cron.time,
              })),
            ),
          [],
        );
      };

      const sendStopMessages = async (socket: Socket) => {
        socket.write(
          JSON.stringify({ runners: collectRunners() } satisfies ServerWriteData) + '\n',
        );
        await stopTasks(() => {
          socket.write(
            JSON.stringify({
              runningPIDs: crontab.flatMap((cron) => cron.getPIDs()),
            } satisfies ServerWriteData) + '\n',
          );
        });
        socket.destroy();
      };

      const sendStatsMessage = (socket: Socket) => {
        socket.write(
          JSON.stringify({ runners: collectRunners() } satisfies ServerWriteData) + '\n',
        );
      };

      const server = net.createServer(async (socket) => {
        socket.on('data', async (data) => {
          switch (data.toString()) {
            case COMMAND_CRON_STOP:
              await sendStopMessages(socket);
              break;
            case COMMAND_CRON_STATS:
              sendStatsMessage(socket);
              break;
          }
        });

        socket.on('error', (err) => {
          ctx.logger.error(err);
        });
      });

      server.listen(opts.port);

      const onSignal = () => {
        stopTasks();
      };
      // CTRL + C
      process.once('SIGINT', onSignal);
      // docker stop / k8s 等
      // 需自行设置足够的超时时间，否则无法优雅关闭定时任务：
      //   docker stop -t 600 <container>
      //   compose: stop_grace_period: 10m
      //   k8s: terminationGracePeriodSeconds: 600
      process.once('SIGTERM', onSignal);

      await Promise.all(crontab.map((cron) => cron.start()));
      // 确保执行中的任务已经完成
      await stopTasks();
      // 等 socket.write 结束才能close
      await sleep(DELAY + 10);
      server.close();
    },
    help: {
      onDocument(doc) {
        doc[COMMAND_CRON_START] = { summary: i18n.t('start') };
      },
    },
  });
};
