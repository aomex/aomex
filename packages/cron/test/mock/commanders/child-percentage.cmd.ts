import { Commander } from '@aomex/console';
import { cron } from '../../../src';

export const commander = new Commander();

commander.create('schedule:child-percentage', {
  mount: [
    cron({
      second: '*/2',
      child: { maxOldSpaceSize: '45%' },
    }),
  ],
  action: () => {},
});
