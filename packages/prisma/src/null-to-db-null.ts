import { DbNull } from '@prisma/client/runtime/client';

/**
 * 把指定字段上的 JS `null` 转成 `Prisma.DbNull`，供可空 Json 写入。
 * 适合在进 Prisma create/update 前（如路由 action）调用。
 */
export const nullToDbNull = <T extends Record<string, unknown>, const K extends keyof T>(
  data: T,
  fields: readonly K[],
): {
  [P in keyof T]: P extends K ? Exclude<T[P], null> | typeof DbNull : T[P];
} => {
  const next: Record<any, unknown> = { ...data };
  for (const key of fields) {
    if (next[key] === null) {
      next[key] = DbNull;
    }
  }
  return next as any;
};
