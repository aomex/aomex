import { Commander } from '@aomex/console';
import { CronMiddleware } from '../../../src';

export const commander = new Commander();

commander.create('schedule:child-conflict', {
  mount: [
    new CronMiddleware({
      second: '*/2',
      child: { maxOldSpaceSize: '0%' },
    }),
  ],
  action: () => {},
});
