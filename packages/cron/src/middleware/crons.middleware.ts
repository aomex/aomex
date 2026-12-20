import { compose, middleware } from '@aomex/common';
import type { ConsoleMiddleware } from '@aomex/console';
import { start } from './start.middleware';
import { eject } from './eject.middleware';
import type { CronsOptions } from '../lib/type';
import { stop } from './stop.middleware';
import { stats } from './stats.middleware';
import { ChildOptions } from '../lib/child-options';

export const crons = (opts: CronsOptions): ConsoleMiddleware => {
  ChildOptions.assert(opts.child, 'crons');
  const middlewareList = [start(opts), eject(opts), stop(opts), stats(opts)];
  const fn = compose(middlewareList);

  return middleware.console({
    fn,
    help: {
      async onDocument(_, { children }) {
        await children(middlewareList);
      },
      async postDocument(_, { children }) {
        await children(middlewareList);
      },
    },
  });
};
