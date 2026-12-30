import { MixinMiddleware } from '@aomex/common';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  MongooseUniqueConstraintError,
  isDuplicateKey,
  mongooseUniqueConstraint,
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

const plain = mongooseUniqueConstraint();
expectType<TypeEqual<MixinMiddleware, typeof plain>>(true);

const custom = mongooseUniqueConstraint('邮箱已被占用');
expectType<TypeEqual<MixinMiddleware, typeof custom>>(true);

const empty = mongooseUniqueConstraint('');
expectType<TypeEqual<MixinMiddleware, typeof empty>>(true);

const omitted = mongooseUniqueConstraint(undefined);
expectType<TypeEqual<MixinMiddleware, typeof omitted>>(true);

const skipped = mongooseUniqueConstraint('邮箱已被占用').skip(true);
expectType<TypeEqual<MixinMiddleware, typeof skipped>>(true);

declare const err: MongooseUniqueConstraintError;
expectType<TypeEqual<409, typeof err.statusCode>>(true);
expectType<TypeEqual<true, typeof err.expose>>(true);
expectType<TypeEqual<11000, typeof err.code>>(true);
expectType<TypeEqual<string, typeof err.message>>(true);
expectType<TypeEqual<unknown, typeof err.cause>>(true);
expectType<TypeEqual<true, MongooseUniqueConstraintError extends Error ? true : false>>(
  true,
);

const constructed = new MongooseUniqueConstraintError('记录已存在', maybe);
expectType<TypeEqual<MongooseUniqueConstraintError, typeof constructed>>(true);

if (maybe instanceof MongooseUniqueConstraintError) {
  expectType<TypeEqual<409, typeof maybe.statusCode>>(true);
}

// @ts-expect-error 文案必须是字符串
mongooseUniqueConstraint(1);

// @ts-expect-error 不能传 null
mongooseUniqueConstraint(null);

// @ts-expect-error 不能传对象
mongooseUniqueConstraint({ errorMessage: '邮箱已被占用' });

// @ts-expect-error 不能传布尔值
mongooseUniqueConstraint(false);

// @ts-expect-error 只接受一个可选字符串
mongooseUniqueConstraint('邮箱已被占用', '记录已存在');

// @ts-expect-error 构造错误必须给文案和 cause
new MongooseUniqueConstraintError('记录已存在');

// @ts-expect-error skip 参数必须是 boolean
mongooseUniqueConstraint().skip('yes');
