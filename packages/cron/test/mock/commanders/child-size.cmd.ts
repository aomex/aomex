import { Commander } from '@aomex/console';
import { cron } from '../../../src';

export const commander = new Commander();

commander.create('schedule:child-size', {
  mount: [
    cron({
      second: '*/2',
      child: { optimizeForSize: true, maxOldSpaceSize: 192 },
    }),
  ],
  action: () => {},
});
