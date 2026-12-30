import { middleware, type MixinMiddleware } from '@aomex/common';
import { i18n } from './i18n';

const UNIQUE_CODE = 11000;
const LEGACY_UNIQUE_CODE = 11001;
const CAUSE_WALK_LIMIT = 8;

/**
 * 是否为 MongoDB / mongoose 唯一键冲突（`code` 为 `11000` 或 `11001`）。
 *
 * 沿 `cause` 有限深度识别，不用 `instanceof`，避免多份驱动对不上。
 * 不识别 {@link MongooseUniqueConstraintError}；中间件改写后的错误请用 `instanceof`。
 */
export function isDuplicateKey(error: unknown): error is Error {
  if (MongooseUniqueConstraint.isRewritten(error)) return false;
  const seen = new Set<object>();
  let current: unknown = error;
  for (let depth = 0; depth < CAUSE_WALK_LIMIT; depth += 1) {
    if (!Error.isError(current)) return false;
    if (MongooseUniqueConstraint.isRewritten(current)) return false;
    if (seen.has(current)) return false;
    seen.add(current);
    if (MongooseUniqueConstraint.isUniqueNode(current)) return true;
    current = current.cause;
  }
  return false;
}

/**
 * 从下游冒出来的唯一约束冲突。
 *
 * 文案是调用方传入的字符串，或通用的「记录已存在」。
 * `statusCode` 为 409，`expose` 为 true，`code` 为 `11000`。
 * `cause` 保留原来的错误。本错误的 message 不使用 MongoDB 或 mongoose 原文。
 */
export class MongooseUniqueConstraintError extends Error {
  readonly statusCode: 409 = 409;
  readonly expose: true = true;
  readonly code: typeof UNIQUE_CODE = UNIQUE_CODE;

  constructor(message: string, cause: unknown) {
    super(message, { cause });
    this.name = 'MongooseUniqueConstraintError';
    Error.captureStackTrace?.(this, new.target);
  }
}

/**
 * 拦截从下游冒出来的唯一约束冲突，换成固定文案。
 *
 * 不传文案时使用「记录已存在」。传入的字符串原样使用。
 * 只处理继续向外抛的冲突。调用方已经接住的错误不会经过这里。其它错误原样继续抛出。
 */
export function mongooseUniqueConstraint(errorMessage?: string): MixinMiddleware {
  return middleware.mixin(async (_ctx, next) => {
    try {
      return await next();
    } catch (error) {
      if (isDuplicateKey(error)) {
        throw new MongooseUniqueConstraintError(
          errorMessage ?? i18n.t('record_already_exists'),
          error,
        );
      }
      throw error;
    }
  });
}

class MongooseUniqueConstraint {
  static isRewritten(error: unknown): boolean {
    return Error.isError(error) && error.name === 'MongooseUniqueConstraintError';
  }

  static isUniqueNode(error: Error): boolean {
    // bulkWrite 会把顶层 code 设成第一条 writeError；混合失败时不能只看顶层 11000
    if (MongooseUniqueConstraint.hasWriteErrors(error)) {
      return MongooseUniqueConstraint.hasUniqueWriteError(error);
    }
    return MongooseUniqueConstraint.isUniqueCode(
      MongooseUniqueConstraint.readCode(error),
    );
  }

  protected static isUniqueCode(code: unknown): boolean {
    return (
      code === UNIQUE_CODE ||
      code === LEGACY_UNIQUE_CODE ||
      code === '11000' ||
      code === '11001'
    );
  }

  protected static readCode(error: Error): unknown {
    if (!('code' in error)) return undefined;
    return (error as Error & { code: unknown }).code;
  }

  protected static hasWriteErrors(error: Error): boolean {
    if (!('writeErrors' in error)) return false;
    const writeErrors = (error as Error & { writeErrors: unknown }).writeErrors;
    return Array.isArray(writeErrors) && writeErrors.length > 0;
  }

  protected static hasUniqueWriteError(error: Error): boolean {
    if (!MongooseUniqueConstraint.hasWriteErrors(error)) return false;
    const writeErrors = (error as Error & { writeErrors: unknown[] }).writeErrors;
    return writeErrors.every((item) => {
      if (!item || typeof item !== 'object') return false;
      if (MongooseUniqueConstraint.isUniqueCode((item as { code?: unknown }).code)) {
        return true;
      }
      const err = (item as { err?: unknown }).err;
      return (
        !!err &&
        typeof err === 'object' &&
        MongooseUniqueConstraint.isUniqueCode((err as { code?: unknown }).code)
      );
    });
  }
}
