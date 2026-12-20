import { Commander } from '@aomex/console';
import { cron } from '../../../src';

export const commander = new Commander();

commander.create('schedule:child', {
  mount: [
    cron({
      second: '*/2',
      child: { optimizeForSize: false, uvThreadpoolSize: 2 },
    }),
  ],
  action: () => {},
});
