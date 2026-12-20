import { cron } from '../../src';
import type { CronOptions } from '../../src/lib/type';

{
  const timeOptions: CronOptions = { time: '* * * * *' };
  const objectOptions: CronOptions = { minute: '*', concurrent: 2, stuckTimeout: '10m' };
  cron(timeOptions);
  cron(objectOptions);
  cron({ time: '0 * * * *', concurrent: 'infinity', args: ['--foo', 1] });
  cron('* * * * *');
}

{
  cron({
    time: '* * * * *',
    // @ts-expect-error waitingTimeout 不再对用户暴露
    waitingTimeout: 0,
  });
  cron({
    time: '* * * * *',
    // @ts-expect-error waitingTimeout 不再对用户暴露
    waitingTimeout: '1m',
  });
  cron({
    minute: '*',
    // @ts-expect-error waitingTimeout 不再对用户暴露
    waitingTimeout: 10_000,
  });
  // @ts-expect-error concurrent 只能是 number 或 infinity
  cron({ time: '* * * * *', concurrent: '2' });
  // @ts-expect-error stuckTimeout 须为时长
  cron({ time: '* * * * *', stuckTimeout: true });
  const extra: CronOptions = {
    time: '* * * * *',
    // @ts-expect-error 多余键 waitingTimeout
    waitingTimeout: 0,
  };
  void extra;
}
