export const CONNECT_REFUSED = 'ECONNREFUSED';

export const COMMAND_CRON_START = 'cron:start';
export const COMMAND_CRON_EJECT = 'cron:eject';
export const COMMAND_CRON_STOP = 'cron:stop';
export const COMMAND_CRON_STATS = 'cron:stats';

export const ENV_CRON = 'AOMEX_CRON';
export const ENV_CRON_SCHEDULE_TIME = 'AOMEX_CRON_SCHEDULE_TIME';
export const ENV_CRON_EXECUTION_TIME = 'AOMEX_CRON_EXECUTION_TIME';
export const ENV_CRON_NEXT_SCHEDULE_TIME = 'AOMEX_CRON_NEXT_SCHEDULE_TIME';

export const TELL_CHILD_STOP = 'CRON_CHILD_STOP';
export const TELL_PARENT_INIT = 'CRON_PARENT_INIT';
export const TELL_CHILD_RESOLVE = 'CRON_CHILD_RESOLVE';
export const TELL_CHILD_REJECT = 'CRON_CHILD_REJECT';
export const TELL_PARENT_ENDED = 'TELL_PARENT_ENDED';
/** 子进程调用了 isAlive 或 isCurrentEpoch，父进程从现在重新计算卡住超时 */
export const TELL_PARENT_RENEW = 'CRON_PARENT_RENEW';
