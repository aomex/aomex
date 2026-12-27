import { terminal, type ConsoleMiddleware } from '@aomex/console';
import { middleware } from '@aomex/common';
import type { CronsOptions, ServerWriteData } from '../lib/type';
import net from 'node:net';
import pidusage from 'pidusage';
import { bytes } from '@aomex/internal-tools';
import { COMMAND_CRON_STATS, CONNECT_REFUSED } from '../lib/constant';
import formatDuration from 'format-duration';
import { i18n } from '../i18n';

export const stats = (opts: CronsOptions): ConsoleMiddleware => {
  return middleware.console({
    fn: async (ctx, next) => {
      if (ctx.input.command !== COMMAND_CRON_STATS) return next();
      ctx.commandMatched = true;

      const { port } = opts;
      let timer: NodeJS.Timeout | undefined;
      // 先建 session，再连 TCP，避免 await 期间错过 error / close
      const logSession = await terminal.createSession();
      const client = net.createConnection({ port }, () => {
        client.write(COMMAND_CRON_STATS);
        timer = setInterval(() => {
          client.write(COMMAND_CRON_STATS);
        }, 600);
      });

      const { resolve, reject, promise } = Promise.withResolvers();
      // 多次resolve不会报错；error / destroy 之后都会走到 close，定时器只在这里清
      client.on('close', () => {
        clearInterval(timer);
        resolve(undefined);
      });
      client.on('error', (err) => {
        // @ts-expect-error
        if (err.code === CONNECT_REFUSED) {
          terminal.printWarning(i18n.t('not_started', { port }));
          resolve(undefined);
        } else {
          reject(err);
        }
      });
      // ConsoleApp 的 SIGINT 只 exit() 不 process.exit；必须关掉 TCP，否则 await 挂起要按第二次
      process.once('SIGINT', () => {
        client.destroy();
      });
      client.on('data', async (data) => {
        // 数据可能会堆积下发，直接用JSON.parse容易出错
        for (const stringifyData of data.toString().split('\n').filter(Boolean)) {
          const jsonData = JSON.parse(stringifyData) as ServerWriteData;
          if (!('runners' in jsonData)) return;

          let stats: Awaited<ReturnType<typeof pidusage>>;
          try {
            stats = await pidusage(jsonData.runners.map((item) => item.pid));
          } catch {
            stats = {};
          }

          logSession.update(
            terminal.generateTable(
              [
                ['PID', 'COMMAND', 'SCHEDULE', 'CPU', 'MEMORY', 'TIME'],
                ...jsonData.runners
                  .map((runner) => {
                    const stat = stats[runner.pid] || { cpu: 0, memory: 0, elapsed: 0 };
                    return { ...runner, ...stat };
                  })
                  .sort((a, b) => b.elapsed - a.elapsed)
                  .map(({ pid, command, schedule, elapsed, cpu, memory }) => {
                    return [
                      pid,
                      command.padEnd(24, ' '),
                      schedule,
                      `${cpu.toFixed(2)}%`,
                      bytes(memory),
                      formatDuration(elapsed, { leading: true }),
                    ];
                  }),
              ],
              {
                columnDefault: { paddingRight: 4 },
                columns: {
                  1: {
                    paddingRight: 1,
                    width: 24,
                    wrapWord: true,
                  },
                },
                drawVerticalLine: () => false,
                drawHorizontalLine: () => false,
              },
            ),
          );
        }
      });
      await promise;
    },
    help: {
      onDocument(doc) {
        doc[COMMAND_CRON_STATS] = { summary: i18n.t('stats') };
      },
    },
  });
};
