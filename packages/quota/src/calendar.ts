import type { QuotaCalendarUnit } from './types';

export type CalendarBucket = {
  /** 桶起点的绝对毫秒。写入 hash 的 `bucket`，并消歧 DST 回拨的同一墙钟小时 */
  startMs: number;
  /** 距下一对应日历界的毫秒（至少为 1） */
  ttlMs: number;
};

/**
 * 解析并校验 IANA 时区；非法则抛错（由调用方包 i18n）。
 */
export function resolveTimeZone(explicit?: string): string {
  const id = explicit ?? Temporal.Now.timeZoneId();
  // 非法 IANA 会抛 RangeError
  Temporal.Now.zonedDateTimeISO(id);
  return id;
}

/**
 * 计算当前日历桶起点与距下一界的 TTL（Temporal，正确处理 DST）。
 */
export function resolveCalendarBucket(
  unit: QuotaCalendarUnit,
  timeZone: string,
  now: Temporal.Instant = Temporal.Now.instant(),
): CalendarBucket {
  const zoned = now.toZonedDateTimeISO(timeZone);

  if (unit === 'day') {
    const start = zoned.startOfDay();
    const next = start.add({ days: 1 });
    return {
      startMs: start.epochMilliseconds,
      ttlMs: ttlUntil(now, next),
    };
  }

  const start = zoned.with({
    minute: 0,
    second: 0,
    millisecond: 0,
    microsecond: 0,
    nanosecond: 0,
  });
  const next = start.add({ hours: 1 });
  return {
    startMs: start.epochMilliseconds,
    ttlMs: ttlUntil(now, next),
  };
}

function ttlUntil(now: Temporal.Instant, next: Temporal.ZonedDateTime): number {
  const ms = Number(next.epochMilliseconds - now.epochMilliseconds);
  return ms > 0 ? Math.ceil(ms) : 1;
}
