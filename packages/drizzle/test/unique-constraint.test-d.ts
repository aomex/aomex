import { MixinMiddleware } from '@aomex/common';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  DrizzleUniqueConstraintError,
  drizzleUniqueConstraint,
  isDuplicateKey,
} from '../src/index';

declare const maybe: unknown;
if (isDuplicateKey(maybe)) {
  expectType<TypeEqual<true, typeof maybe extends Error ? true : false>>(true);
  expectType<TypeEqual<string, typeof maybe.message>>(true);
  expectType<TypeEqual<unknown, typeof maybe.cause>>(true);
}

declare const plainError: Error;
if (isDuplicateKey(plainError)) {
  expectType<TypeEqual<Error, typeof plainError>>(true);
  expectType<TypeEqual<string, typeof plainError.message>>(true);
}

// @ts-expect-error 入参是 unknown，不能省略
isDuplicateKey();

// @ts-expect-error 不能传两个参数
isDuplicateKey(maybe, maybe);

const plain = drizzleUniqueConstraint();
expectType<TypeEqual<MixinMiddleware, typeof plain>>(true);

const custom = drizzleUniqueConstraint('邮箱已被占用');
expectType<TypeEqual<MixinMiddleware, typeof custom>>(true);

const empty = drizzleUniqueConstraint('');
expectType<TypeEqual<MixinMiddleware, typeof empty>>(true);

const omitted = drizzleUniqueConstraint(undefined);
expectType<TypeEqual<MixinMiddleware, typeof omitted>>(true);

const skipped = drizzleUniqueConstraint('邮箱已被占用').skip(true);
expectType<TypeEqual<MixinMiddleware, typeof skipped>>(true);

declare const err: DrizzleUniqueConstraintError;
expectType<TypeEqual<409, typeof err.statusCode>>(true);
expectType<TypeEqual<true, typeof err.expose>>(true);
expectType<TypeEqual<'UNIQUE_CONSTRAINT', typeof err.code>>(true);
expectType<TypeEqual<string, typeof err.message>>(true);
expectType<TypeEqual<unknown, typeof err.cause>>(true);
expectType<TypeEqual<true, DrizzleUniqueConstraintError extends Error ? true : false>>(
  true,
);

const constructed = new DrizzleUniqueConstraintError('记录已存在', maybe);
expectType<TypeEqual<DrizzleUniqueConstraintError, typeof constructed>>(true);

if (maybe instanceof DrizzleUniqueConstraintError) {
  expectType<TypeEqual<409, typeof maybe.statusCode>>(true);
}

// @ts-expect-error 文案必须是字符串
drizzleUniqueConstraint(1);

// @ts-expect-error 不能传 null
drizzleUniqueConstraint(null);

// @ts-expect-error 不能传对象
drizzleUniqueConstraint({ errorMessage: '邮箱已被占用' });

// @ts-expect-error 不能传布尔值
drizzleUniqueConstraint(false);

// @ts-expect-error 只接受一个可选字符串
drizzleUniqueConstraint('邮箱已被占用', '记录已存在');

// @ts-expect-error 构造错误必须给文案和 cause
new DrizzleUniqueConstraintError('记录已存在');

// @ts-expect-error skip 参数必须是 boolean
drizzleUniqueConstraint().skip('yes');
