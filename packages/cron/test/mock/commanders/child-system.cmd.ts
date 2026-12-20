import { Commander } from '@aomex/console';
import { cron } from '../../../src';

export const commander = new Commander();

commander.create('schedule:child-system', {
  mount: [
    cron({
      second: '*/2',
      child: {
        optimizeForSize: 'system',
        uvThreadpoolSize: 'system',
        v8PoolSize: 'system',
        mallocArenaMax: 'system',
      },
    }),
  ],
  action: () => {},
});
