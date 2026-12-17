import { readdir } from 'node:fs/promises';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';
import {
  compose,
  ensureI18nLanguage,
  I18n,
  type MixinMiddleware,
  type Next,
} from '@aomex/common';
import { describe, expect, test } from 'vitest';
import { i18n } from '../src/i18n';
import {
  PrismaUniqueConstraintError,
  isDuplicateKey,
  prismaUniqueConstraint,
} from '../src/unique-constraint';

const SECRET = 'password=secret-token';

const known = (
  code: string,
  message = `Unique constraint failed on the fields: (\`email\`) ${SECRET}`,
  meta?: Record<string, unknown>,
) =>
  new PrismaClientKnownRequestError(message, {
    code,
    clientVersion: '0.0.0',
    meta,
  });

const invoke = (md: MixinMiddleware, next: Next) => md['fn']({}, next);

describe('isDuplicateKey', () => {
  test('识别真实的 P2002', () => {
    const error = known('P2002');
    expect(isDuplicateKey(error)).toBe(true);
    if (isDuplicateKey(error)) {
      expect(error.code).toBe('P2002');
    }
  });

  test('不识别中间件改写后的错误', () => {
    const wrapped = new PrismaUniqueConstraintError('记录已存在', known('P2002'));
    expect(isDuplicateKey(wrapped)).toBe(false);
    expect(wrapped).toBeInstanceOf(PrismaUniqueConstraintError);
  });

  test.each([
    ['普通 Error', new Error('nope')],
    ['字符串', 'boom'],
    ['null', null],
    ['undefined', undefined],
    ['数字', 409],
    ['同名但不是 P2002', known('P2003')],
    ['小写错误码', known('p2002')],
    ['带空格的错误码', known('P2002 ')],
    [
      '非 Error 对象',
      { name: 'PrismaClientKnownRequestError', code: 'P2002', message: SECRET },
    ],
  ] as const)('%s', (_label, value) => {
    expect(isDuplicateKey(value)).toBe(false);
  });

  test('没有 code', () => {
    const cause = new Error(SECRET);
    cause.name = 'PrismaClientKnownRequestError';
    expect(isDuplicateKey(cause)).toBe(false);
  });

  test('code 不是字符串', () => {
    const cause = new Error(SECRET);
    cause.name = 'PrismaClientKnownRequestError';
    Object.assign(cause, { code: 2002 });
    expect(isDuplicateKey(cause)).toBe(false);
  });

  test('名字不对', () => {
    const cause = new Error(SECRET);
    Object.assign(cause, { code: 'P2002' });
    expect(isDuplicateKey(cause)).toBe(false);
  });

  test('code 在原型上且是 P2002', () => {
    const base = new Error('base');
    Object.defineProperty(base, 'code', { value: 'P2002' });
    const cause = new Error(SECRET);
    Object.setPrototypeOf(cause, base);
    cause.name = 'PrismaClientKnownRequestError';
    expect(isDuplicateKey(cause)).toBe(true);
  });
});

test('下游成功时把返回值传出去', async () => {
  await expect(invoke(prismaUniqueConstraint(), async () => 'ok')).resolves.toBe('ok');
});

test('不传文案时使用通用文案，并不带上 Prisma 原文', async () => {
  const cause = known('P2002', `Unique constraint failed ${SECRET}`, {
    modelName: 'User',
    table: 'sys_user',
  });

  await expect(
    invoke(prismaUniqueConstraint(), async () => Promise.reject(cause)),
  ).rejects.toSatisfy((error: unknown) => {
    expect(error).toBeInstanceOf(PrismaUniqueConstraintError);
    expect(error).toBeInstanceOf(Error);
    expect(error).toMatchObject({
      name: 'PrismaUniqueConstraintError',
      message: '记录已存在',
      statusCode: 409,
      expose: true,
      code: 'P2002',
      cause,
    });
    const typed = error as PrismaUniqueConstraintError;
    expect(typed.message).toBe(i18n.t('record_already_exists'));
    expect(typed.message).not.toContain(SECRET);
    expect(typed.message).not.toContain('email');
    expect(typed.message).not.toContain('sys_user');
    expect(typed.message).not.toContain('User');
    expect('meta' in typed).toBe(false);
    expect(typed.stack).toContain('记录已存在');
    return true;
  });
});

test('传入字符串时原样作为文案', async () => {
  const cause = known('P2002');
  await expect(
    invoke(prismaUniqueConstraint('邮箱已被占用'), async () => {
      throw cause;
    }),
  ).rejects.toMatchObject({
    message: '邮箱已被占用',
    cause,
  });
});

test('空字符串也按调用方文案使用', async () => {
  await expect(
    invoke(prismaUniqueConstraint(''), async () => {
      throw known('P2002');
    }),
  ).rejects.toMatchObject({ message: '' });
});

test('不同中间件各自记住自己的文案', async () => {
  const first = prismaUniqueConstraint('甲');
  const second = prismaUniqueConstraint('乙');
  await expect(
    invoke(first, async () => {
      throw known('P2002');
    }),
  ).rejects.toMatchObject({ message: '甲' });
  await expect(
    invoke(second, async () => {
      throw known('P2002');
    }),
  ).rejects.toMatchObject({ message: '乙' });
});

test('复合字段和索引名都换成同一句文案', async () => {
  const fields = known('P2002', 'fields', {
    constraint: { fields: ['user_id', 'org_id'] },
  });
  const index = known('P2002', 'index', {
    constraint: { index: 'Membership_userId_orgId_key' },
  });

  await expect(
    invoke(prismaUniqueConstraint(), async () => {
      throw fields;
    }),
  ).rejects.toMatchObject({ message: '记录已存在', cause: fields });
  await expect(
    invoke(prismaUniqueConstraint(), async () => {
      throw index;
    }),
  ).rejects.toMatchObject({ message: '记录已存在', cause: index });
});

test('不读取 meta', async () => {
  const cause = known('P2002');
  Object.defineProperty(cause, 'meta', {
    get() {
      throw new Error('meta read');
    },
  });
  await expect(
    invoke(prismaUniqueConstraint(), async () => {
      throw cause;
    }),
  ).rejects.toMatchObject({ message: '记录已存在', cause });
});

describe('原样继续抛出', () => {
  const samples: readonly [string, unknown][] = [
    ['普通 Error', new Error('nope')],
    ['字符串', 'boom'],
    ['null', null],
    ['undefined', undefined],
    ['数字', 409],
    ['同名但不是 P2002', known('P2003', 'Foreign key constraint violated')],
    ['原始查询错误', known('P2010', `Raw query failed ${SECRET}`)],
    ['小写错误码', known('p2002')],
    ['带空格的错误码', known('P2002 ')],
    [
      '非 Error 对象',
      { name: 'PrismaClientKnownRequestError', code: 'P2002', message: SECRET },
    ],
  ];

  test.each(samples)('%s', async (_label, cause) => {
    await expect(
      invoke(prismaUniqueConstraint('不会用到'), async () => {
        throw cause;
      }),
    ).rejects.toBe(cause);
  });

  test('没有 code', async () => {
    const cause = new Error(SECRET);
    cause.name = 'PrismaClientKnownRequestError';
    await expect(
      invoke(prismaUniqueConstraint(), async () => {
        throw cause;
      }),
    ).rejects.toBe(cause);
  });

  test('code 不是字符串', async () => {
    const cause = new Error(SECRET);
    cause.name = 'PrismaClientKnownRequestError';
    Object.assign(cause, { code: 2002 });
    await expect(
      invoke(prismaUniqueConstraint(), async () => {
        throw cause;
      }),
    ).rejects.toBe(cause);
  });

  test('名字不对', async () => {
    const cause = new Error(SECRET);
    Object.assign(cause, { code: 'P2002' });
    await expect(
      invoke(prismaUniqueConstraint(), async () => {
        throw cause;
      }),
    ).rejects.toBe(cause);
  });

  test('code 在原型上且不是 P2002', async () => {
    const base = new Error('base');
    Object.defineProperty(base, 'code', { value: 'P2003' });
    const cause = new Error(SECRET);
    Object.setPrototypeOf(cause, base);
    cause.name = 'PrismaClientKnownRequestError';
    await expect(
      invoke(prismaUniqueConstraint(), async () => {
        throw cause;
      }),
    ).rejects.toBe(cause);
  });
});

test('跳过中间件时不改写唯一约束错误', async () => {
  const cause = known('P2002');
  await expect(
    compose([prismaUniqueConstraint('邮箱已被占用').skip(true)])({}, async () => {
      throw cause;
    }),
  ).rejects.toBe(cause);
});

test('组合后仍把唯一约束错误抛出去', async () => {
  const cause = known('P2002');
  await expect(
    compose([prismaUniqueConstraint()])({}, async () => {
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
      invoke(prismaUniqueConstraint(), async () => {
        throw known('P2002');
      }),
    ).rejects.toMatchObject({ message: 'The record already exists' });
  });

  await I18n.provider('ja-JP', async () => {
    await expect(
      invoke(prismaUniqueConstraint(), async () => {
        throw known('P2002');
      }),
    ).rejects.toMatchObject({ message: 'レコードは既に存在します' });
  });

  await expect(
    invoke(prismaUniqueConstraint(), async () => {
      throw known('P2002');
    }),
  ).rejects.toMatchObject({ message: '记录已存在' });
});

test('每种语言都有非空的通用文案', async () => {
  const dir = new URL('../src/i18n/locales/', import.meta.url);
  const files = (await readdir(dir)).filter((file) => file.endsWith('.ts'));
  expect(files.length).toBeGreaterThan(60);

  for (const file of files) {
    const mod = (await import(new URL(file, dir).href)) as {
      default?: { record_already_exists?: unknown };
      en?: { record_already_exists?: unknown };
      zh?: { record_already_exists?: unknown };
    };
    const dict = mod.default ?? mod.en ?? mod.zh;
    expect(dict?.record_already_exists, file).toEqual(expect.any(String));
    expect(String(dict?.record_already_exists).length, file).toBeGreaterThan(0);
  }
});
