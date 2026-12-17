import { MixinMiddleware } from '@aomex/common';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  PrismaUniqueConstraintError,
  isDuplicateKey,
  prismaUniqueConstraint,
} from '../src/unique-constraint';

declare const maybe: unknown;
if (isDuplicateKey(maybe)) {
  expectType<TypeEqual<'P2002', typeof maybe.code>>(true);
  expectType<TypeEqual<true, typeof maybe extends Error ? true : false>>(true);
  expectType<TypeEqual<string, typeof maybe.message>>(true);
}

declare const plainError: Error;
if (isDuplicateKey(plainError)) {
  expectType<TypeEqual<'P2002', typeof plainError.code>>(true);
}

// @ts-expect-error 入参是 unknown，不能省略
isDuplicateKey();

// @ts-expect-error 不能传两个参数
isDuplicateKey(maybe, maybe);

const plain = prismaUniqueConstraint();
expectType<TypeEqual<MixinMiddleware, typeof plain>>(true);

const custom = prismaUniqueConstraint('邮箱已被占用');
expectType<TypeEqual<MixinMiddleware, typeof custom>>(true);

const empty = prismaUniqueConstraint('');
expectType<TypeEqual<MixinMiddleware, typeof empty>>(true);

const omitted = prismaUniqueConstraint(undefined);
expectType<TypeEqual<MixinMiddleware, typeof omitted>>(true);

const skipped = prismaUniqueConstraint('邮箱已被占用').skip(true);
expectType<TypeEqual<MixinMiddleware, typeof skipped>>(true);

declare const err: PrismaUniqueConstraintError;
expectType<TypeEqual<409, typeof err.statusCode>>(true);
expectType<TypeEqual<true, typeof err.expose>>(true);
expectType<TypeEqual<'P2002', typeof err.code>>(true);
expectType<TypeEqual<string, typeof err.message>>(true);
expectType<TypeEqual<unknown, typeof err.cause>>(true);
expectType<TypeEqual<true, PrismaUniqueConstraintError extends Error ? true : false>>(
  true,
);

// @ts-expect-error 文案必须是字符串
prismaUniqueConstraint(1);

// @ts-expect-error 不能传 null
prismaUniqueConstraint(null);

// @ts-expect-error 不能传对象
prismaUniqueConstraint({ errorMessage: '邮箱已被占用' });

// @ts-expect-error 不能传布尔值
prismaUniqueConstraint(false);

// @ts-expect-error 只接受一个可选字符串
prismaUniqueConstraint('邮箱已被占用', '记录已存在');
