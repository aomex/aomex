import type { TimerOptions } from 'node:timers';
import timers from 'node:timers/promises';
import { parseDuration, type DurationInput } from './duration';

// TimeoutOverflowWarning: 2147483648 does not fit into a 32-bit signed integer. Timeout duration was set to 1.
// setTimeout最大执行时间：2^31 - 1
const MAX_DURATION = 2147483647;

/**
 * 等待指定的时间后再往下执行（毫秒数或可读时长字符串）。
 * 可通过 `options.signal` 取消等待（reject `AbortError`）；超长时长会分段等待，中途 abort 会停止后续分段。
 */
export const sleep = async (
  duration: DurationInput,
  options?: TimerOptions,
): Promise<void> => {
  let durationMS = parseDuration(duration);
  if (durationMS <= 0) {
    // 与 Node 一致：已 abort 时即使无需等待也立即失败
    if (options?.signal?.aborted) {
      return timers.setTimeout(0, undefined, options);
    }
    return;
  }
  if (durationMS <= MAX_DURATION) {
    return timers.setTimeout(durationMS, undefined, options);
  }
  do {
    await timers.setTimeout(
      durationMS > MAX_DURATION ? MAX_DURATION : durationMS,
      undefined,
      options,
    );
    durationMS -= MAX_DURATION;
  } while (durationMS > 0);
};
