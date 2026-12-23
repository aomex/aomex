import { middleware } from '@aomex/common';
import type { ConsoleMiddleware } from '@aomex/console';
import { collectCrontab } from '../lib/collect-crontab';
import type { CronsOptions } from '../lib/type';
import { i18n } from '../i18n';
import { COMMAND_CRON_EJECT } from '../lib/constant';

export const eject = (opts: CronsOptions): ConsoleMiddleware => {
  return middleware.console({
    fn: async (ctx, next) => {
      if (ctx.input.command !== COMMAND_CRON_EJECT) return next();

      ctx.commandMatched = true;
      const crontab = await collectCrontab(opts, ctx.logger);
      console.log(crontab.map((cron) => cron.toString()).join('\n'));
    },
    help: {
      onDocument(doc) {
        doc[COMMAND_CRON_EJECT] = {
          summary: i18n.t('eject'),
        };
      },
    },
  });
};
