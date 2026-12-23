import { middleware, type MixinMiddleware } from '@aomex/common';
import { i18n } from './i18n';

const UNIQUE_CODE = 'UNIQUE_CONSTRAINT';
const CAUSE_WALK_LIMIT = 8;
const SQLITE_UNIQUE_CODES = new Set([
  'SQLITE_CONSTRAINT_UNIQUE',
  'SQLITE_CONSTRAINT_PRIMARYKEY',
]);
const SQLITE_UNIQUE_MESSAGE = /UNIQUE constraint failed/;

/**
 * 是否为 Drizzle 查询触发的唯一键 / 主键冲突。
 *
 * 0.45 起驱动错误包在 `cause` 上，且包装错误的 `name` 仍是 `Error`。
 * 沿 `cause` 有限深度识别各方言错误码，不用 `instanceof`。
 * 不识别 {@link DrizzleUniqueConstraintError}；中间件改写后的错误请用 `instanceof`。
 */
export function isDuplicateKey(error: unknown): error is Error {
  if (DrizzleUniqueConstraint.isRewritten(error)) return false;
  const seen = new Set<object>();
  let current: unknown = error;
  for (let depth = 0; depth < CAUSE_WALK_LIMIT; depth += 1) {
    if (!Error.isError(current)) return false;
    if (DrizzleUniqueConstraint.isRewritten(current)) return false;
    if (seen.has(current)) return false;
    seen.add(current);
    if (DrizzleUniqueConstraint.isUniqueNode(current)) return true;
    current = current.cause;
  }
  return false;
}

/**
 * 从下游冒出来的唯一约束冲突。
 *
 * 文案是调用方传入的字符串，或通用的「记录已存在」。
 * `statusCode` 为 409，`expose` 为 true，`code` 为 `UNIQUE_CONSTRAINT`。
 * `cause` 保留原来的错误。本错误的 message 不使用驱动或 SQL 原文。
 */
export class DrizzleUniqueConstraintError extends Error {
  readonly statusCode: 409 = 409;
  readonly expose: true = true;
  readonly code: typeof UNIQUE_CODE = UNIQUE_CODE;

  constructor(message: string, cause: unknown) {
    super(message, { cause });
    this.name = 'DrizzleUniqueConstraintError';
    Error.captureStackTrace?.(this, new.target);
  }
}

/**
 * 拦截从下游冒出来的唯一约束冲突，换成固定文案。
 *
 * 不传文案时使用「记录已存在」。传入的字符串原样使用。
 * 只处理继续向外抛的冲突。调用方已经接住的错误不会经过这里。其它错误原样继续抛出。
 */
export function drizzleUniqueConstraint(errorMessage?: string): MixinMiddleware {
  return middleware.mixin(async (_ctx, next) => {
    try {
      return await next();
    } catch (error) {
      if (isDuplicateKey(error)) {
        throw new DrizzleUniqueConstraintError(
          errorMessage ?? i18n.t('record_already_exists'),
          error,
        );
      }
      throw error;
    }
  });
}

class DrizzleUniqueConstraint {
  static isRewritten(error: unknown): boolean {
    return Error.isError(error) && error.name === 'DrizzleUniqueConstraintError';
  }

  static isUniqueNode(error: Error): boolean {
    const code = DrizzleUniqueConstraint.readString(error, 'code');
    const extendedCode = DrizzleUniqueConstraint.readString(error, 'extendedCode');
    const errno = DrizzleUniqueConstraint.readNumber(error, 'errno');

    if (code === '23505') return true;
    if (code === 'ER_DUP_ENTRY' || errno === 1062) return true;
    if (code && SQLITE_UNIQUE_CODES.has(code)) return true;
    if (extendedCode && SQLITE_UNIQUE_CODES.has(extendedCode)) return true;

    // 包装错误的 message 含 SQL 与 params，不能拿来匹配。
    if (DrizzleUniqueConstraint.isQueryWrapper(error)) return false;
    return SQLITE_UNIQUE_MESSAGE.test(error.message);
  }

  protected static isQueryWrapper(error: Error): boolean {
    return 'query' in error && 'params' in error;
  }

  protected static readString(error: Error, key: string): string | undefined {
    if (!(key in error)) return undefined;
    const value = (error as Error & Record<string, unknown>)[key];
    return typeof value === 'string' ? value : undefined;
  }

  protected static readNumber(error: Error, key: string): number | undefined {
    if (!(key in error)) return undefined;
    const value = (error as Error & Record<string, unknown>)[key];
    return typeof value === 'number' ? value : undefined;
  }
}
