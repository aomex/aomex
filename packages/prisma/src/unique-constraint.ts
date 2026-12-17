import { middleware, type MixinMiddleware } from '@aomex/common';
import { i18n } from './i18n';

const PRISMA_KNOWN_REQUEST = 'PrismaClientKnownRequestError';
const UNIQUE_CODE = 'P2002';

/**
 * 是否为 Prisma 唯一键冲突（`PrismaClientKnownRequestError` 且 `code === 'P2002'`）。
 *
 * 按 `name` 与 `code` 识别，不用 `instanceof`，避免多份 `@prisma/client` 对不上。
 * 不识别 {@link PrismaUniqueConstraintError}；中间件改写后的错误请用 `instanceof`。
 */
export function isDuplicateKey(error: unknown): error is Error & { code: 'P2002' } {
  if (!Error.isError(error)) return false;
  if (error.name !== PRISMA_KNOWN_REQUEST) return false;
  return 'code' in error && (error as { code: unknown }).code === UNIQUE_CODE;
}

/**
 * 从下游冒出来的唯一约束冲突（Prisma `P2002`）。
 *
 * 文案是调用方传入的字符串，或通用的「记录已存在」。
 * `statusCode` 为 409，`expose` 为 true，`code` 为 `P2002`。
 * `cause` 保留原来的 Prisma 错误。本错误的 message 不使用 Prisma 自带文案。
 */
export class PrismaUniqueConstraintError extends Error {
  readonly statusCode: 409 = 409;
  readonly expose: true = true;
  readonly code: 'P2002' = 'P2002';

  constructor(message: string, cause: unknown) {
    super(message, { cause });
    this.name = 'PrismaUniqueConstraintError';
    Error.captureStackTrace?.(this, new.target);
  }
}

/**
 * 拦截从下游冒出来的 Prisma 唯一约束冲突，换成固定文案。
 *
 * 不传文案时使用「记录已存在」。传入的字符串原样使用。
 * 只处理继续向外抛的 `P2002`。调用方已经接住的错误不会经过这里。其它错误原样继续抛出。
 */
export function prismaUniqueConstraint(errorMessage?: string): MixinMiddleware {
  return middleware.mixin(async (_ctx, next) => {
    try {
      return await next();
    } catch (error) {
      if (isDuplicateKey(error)) {
        throw new PrismaUniqueConstraintError(
          errorMessage ?? i18n.t('record_already_exists'),
          error,
        );
      }
      throw error;
    }
  });
}
