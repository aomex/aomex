import { readdir } from 'node:fs/promises';
import {
  compose,
  ensureI18nLanguage,
  I18n,
  type MixinMiddleware,
  type Next,
} from '@aomex/common';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { defineMongooseModel, field } from '../src';
import { i18n } from '../src/i18n';
import {
  MongooseUniqueConstraintError,
  isDuplicateKey,
  mongooseUniqueConstraint,
} from '../src/unique-constraint';
import { getMongoBinary } from './helper/get-mongo-binary';

const SECRET = 'password=secret-token';

const driverError = (fields: Record<string, unknown>, message = SECRET) => {
  const error = new Error(message);
  Object.assign(error, fields);
  return error;
};

const invoke = (md: MixinMiddleware, next: Next) => md['fn']({}, next);

describe('isDuplicateKey', () => {
  test('识别 11000 / 11001', () => {
    expect(isDuplicateKey(driverError({ code: 11000 }))).toBe(true);
    expect(isDuplicateKey(driverError({ code: 11001 }))).toBe(true);
    expect(isDuplicateKey(driverError({ code: '11000' }))).toBe(true);
    expect(isDuplicateKey(driverError({ code: '11001' }))).toBe(true);
  });

  test('识别 cause 上的冲突', () => {
    const inner = driverError({ code: 11000 });
    expect(isDuplicateKey(new Error('wrapped', { cause: inner }))).toBe(true);
  });

  test('识别全部为唯一冲突的 writeErrors', () => {
    expect(
      isDuplicateKey(
        driverError({
          writeErrors: [{ code: 11000 }, { err: { code: 11001 } }],
        }),
      ),
    ).toBe(true);
  });

  test('不识别中间件改写后的错误', () => {
    const rewritten = new MongooseUniqueConstraintError(
      '记录已存在',
      driverError({ code: 11000 }),
    );
    expect(isDuplicateKey(rewritten)).toBe(false);
    expect(rewritten).toBeInstanceOf(MongooseUniqueConstraintError);
  });

  test.each([
    ['普通 Error', new Error('nope')],
    ['字符串', 'boom'],
    ['null', null],
    ['undefined', undefined],
    ['数字', 409],
    ['其它错误码', driverError({ code: 121 })],
    ['小写字符串', driverError({ code: 'e11000' })],
    ['带空格', driverError({ code: '11000 ' })],
    ['非 Error 对象', { code: 11000, message: SECRET }],
    ['空 writeErrors', driverError({ writeErrors: [] })],
    ['混合 writeErrors', driverError({ writeErrors: [{ code: 11000 }, { code: 121 }] })],
    [
      '顶层 11000 但 writeErrors 混有其它失败',
      driverError({
        code: 11000,
        writeErrors: [{ code: 11000 }, { code: 121 }],
      }),
    ],
    ['残缺 writeErrors', driverError({ writeErrors: [null, { code: 11000 }] })],
    ['writeErrors 不是数组', driverError({ writeErrors: { code: 11000 } })],
    ['writeErrors 项没有 code', driverError({ writeErrors: [{ err: {} }] })],
  ] as const)('%s', (_label, value) => {
    expect(isDuplicateKey(value)).toBe(false);
  });

  test('cause 链上的改写错误不再识别为冲突', () => {
    const rewritten = new MongooseUniqueConstraintError(
      '记录已存在',
      driverError({ code: 11000 }),
    );
    expect(isDuplicateKey(new Error('wrapped', { cause: rewritten }))).toBe(false);
  });

  test('cause 成环时停止', () => {
    const error = new Error(SECRET);
    error.cause = error;
    expect(isDuplicateKey(error)).toBe(false);
  });

  test('cause 超过深度上限后不再继续识别', () => {
    let current: Error = driverError({ code: 11000 });
    for (let i = 0; i < 8; i += 1) {
      current = new Error(`wrap-${i}`, { cause: current });
    }
    expect(isDuplicateKey(current)).toBe(false);
  });
});

describe('mongooseUniqueConstraint', () => {
  test('下游成功时把返回值传出去', async () => {
    await expect(invoke(mongooseUniqueConstraint(), async () => 'ok')).resolves.toBe(
      'ok',
    );
  });

  test('不传文案时使用通用文案，并不带上驱动原文', async () => {
    const cause = driverError({ code: 11000 }, `E11000 duplicate key ${SECRET}`);
    await expect(
      invoke(mongooseUniqueConstraint(), async () => Promise.reject(cause)),
    ).rejects.toSatisfy((error: unknown) => {
      expect(error).toBeInstanceOf(MongooseUniqueConstraintError);
      expect(error).toMatchObject({
        name: 'MongooseUniqueConstraintError',
        message: '记录已存在',
        statusCode: 409,
        expose: true,
        code: 11000,
        cause,
      });
      const typed = error as MongooseUniqueConstraintError;
      expect(typed.message).toBe(i18n.t('record_already_exists'));
      expect(typed.message).not.toContain(SECRET);
      expect(typed.stack).toContain('记录已存在');
      return true;
    });
  });

  test('传入字符串时原样作为文案', async () => {
    const cause = driverError({ code: 11000 });
    await expect(
      invoke(mongooseUniqueConstraint('邮箱已被占用'), async () => {
        throw cause;
      }),
    ).rejects.toMatchObject({ message: '邮箱已被占用', cause });
  });

  test('空字符串也按调用方文案使用', async () => {
    await expect(
      invoke(mongooseUniqueConstraint(''), async () => {
        throw driverError({ code: 11000 });
      }),
    ).rejects.toMatchObject({ message: '' });
  });

  test('不同中间件各自记住自己的文案', async () => {
    const first = mongooseUniqueConstraint('甲');
    const second = mongooseUniqueConstraint('乙');
    await expect(
      invoke(first, async () => {
        throw driverError({ code: 11000 });
      }),
    ).rejects.toMatchObject({ message: '甲' });
    await expect(
      invoke(second, async () => {
        throw driverError({ code: 11000 });
      }),
    ).rejects.toMatchObject({ message: '乙' });
  });

  test.each([
    ['普通 Error', new Error('nope')],
    ['字符串', 'boom'],
    ['null', null],
    ['其它错误码', driverError({ code: 121 })],
  ] as const)('原样继续抛出：%s', async (_label, cause) => {
    await expect(
      invoke(mongooseUniqueConstraint('不会用到'), async () => {
        throw cause;
      }),
    ).rejects.toBe(cause);
  });

  test('跳过中间件时不改写唯一约束错误', async () => {
    const cause = driverError({ code: 11000 });
    await expect(
      compose([mongooseUniqueConstraint('邮箱已被占用').skip(true)])({}, async () => {
        throw cause;
      }),
    ).rejects.toBe(cause);
  });

  test('组合后仍把唯一约束错误抛出去', async () => {
    const cause = driverError({ code: 11000 });
    await expect(
      compose([mongooseUniqueConstraint()])({}, async () => {
        throw cause;
      }),
    ).rejects.toMatchObject({ message: '记录已存在', cause });
  });

  test('请求语言下使用对应通用文案', async () => {
    await ensureI18nLanguage('en-US');
    await ensureI18nLanguage('ja-JP');
    await ensureI18nLanguage('zh-CN');

    await I18n.provider('en-US', async () => {
      await expect(
        invoke(mongooseUniqueConstraint(), async () => {
          throw driverError({ code: 11000 });
        }),
      ).rejects.toMatchObject({ message: 'The record already exists' });
    });

    await I18n.provider('ja-JP', async () => {
      await expect(
        invoke(mongooseUniqueConstraint(), async () => {
          throw driverError({ code: 11000 });
        }),
      ).rejects.toMatchObject({ message: 'レコードは既に存在します' });
    });

    await expect(
      invoke(mongooseUniqueConstraint(), async () => {
        throw driverError({ code: 11000 });
      }),
    ).rejects.toMatchObject({ message: '记录已存在' });
  });

  test('每种语言都有非空的通用文案', async () => {
    const dir = new URL('../src/i18n/locales/', import.meta.url);
    const files = (await readdir(dir)).filter((file) => file.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(60);

    for (const file of files) {
      const mod = (await import(new URL(file, dir).href)) as {
        default?: { record_already_exists?: unknown; invalid_model?: unknown };
        en?: { record_already_exists?: unknown; invalid_model?: unknown };
        zh?: { record_already_exists?: unknown; invalid_model?: unknown };
      };
      const dict = mod.default ?? mod.en ?? mod.zh;
      expect(dict?.record_already_exists, file).toEqual(expect.any(String));
      expect(String(dict?.record_already_exists).length, file).toBeGreaterThan(0);
      expect(dict?.invalid_model, file).toEqual(expect.any(String));
      expect(String(dict?.invalid_model).length, file).toBeGreaterThan(0);
    }
  });
});

describe('真实 MongoDB 冲突', () => {
  let mongod!: MongoMemoryServer;

  beforeEach(async () => {
    mongod = await MongoMemoryServer.create({ binary: getMongoBinary() });
    await mongoose.connect(mongod.getUri());
  }, 60_000);

  afterEach(async () => {
    Object.keys(mongoose.models).forEach((modelName) => {
      mongoose.deleteModel(modelName);
    });
    await mongoose.disconnect();
    await mongod.stop({ doCleanup: true });
  });

  test('唯一索引冲突会被中间件收成 409', async () => {
    const model = defineMongooseModel('uniq_user', {
      schemas: { email: field.string() },
      indexes: [{ fields: { email: 'asc' }, unique: true }],
    });
    await model.syncIndexes();
    await model.create({ email: 'a@example.com' });

    const cause = await model.create({ email: 'a@example.com' }).then(
      () => {
        throw new Error('expected duplicate');
      },
      (error: unknown) => error,
    );
    expect(isDuplicateKey(cause)).toBe(true);

    await expect(
      invoke(mongooseUniqueConstraint(), async () => {
        throw cause;
      }),
    ).rejects.toMatchObject({
      name: 'MongooseUniqueConstraintError',
      message: '记录已存在',
      statusCode: 409,
      code: 11000,
    });
  });

  test('bulkWrite 混合失败时不把整次错误收成唯一冲突', async () => {
    const model = defineMongooseModel('uniq_bulk_mixed', {
      schemas: { email: field.string(), name: field.string() },
      indexes: [{ fields: { email: 'asc' }, unique: true }],
    });
    await model.syncIndexes();
    await model.create({ email: 'a@example.com', name: 'neo' });
    await mongoose.connection.db!.command({
      collMod: model.raw.collection.collectionName,
      validator: { name: { $type: 'string' } },
      validationLevel: 'strict',
    });

    const cause = await model.raw.collection
      .insertMany(
        [
          { email: 'a@example.com', name: 'dup' },
          { email: 'c@example.com', name: 1 },
        ],
        { ordered: false },
      )
      .then(
        () => {
          throw new Error('expected mixed bulk failure');
        },
        (error: unknown) => error,
      );
    expect(isDuplicateKey(cause)).toBe(false);
    await expect(
      invoke(mongooseUniqueConstraint(), async () => {
        throw cause;
      }),
    ).rejects.toBe(cause);
  });
});
