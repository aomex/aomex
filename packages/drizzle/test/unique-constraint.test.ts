import { readdir } from 'node:fs/promises';
import {
  compose,
  ensureI18nLanguage,
  I18n,
  type MixinMiddleware,
  type Next,
} from '@aomex/common';
import { DrizzleQueryError } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';
import { i18n } from '../src/i18n';
import {
  DrizzleUniqueConstraintError,
  drizzleUniqueConstraint,
  isDuplicateKey,
} from '../src/unique-constraint';

const SECRET = 'password=secret-token';

const driverError = (fields: Record<string, unknown>, message = SECRET) => {
  const error = new Error(message);
  Object.assign(error, fields);
  return error;
};

const wrapped = (cause: Error, params: unknown[] = [SECRET]) =>
  new DrizzleQueryError('insert into users values ($1)', params, cause);

const invoke = (md: MixinMiddleware, next: Next) => md['fn']({}, next);

describe('isDuplicateKey', () => {
  test('识别 cause 上的 PG / MySQL / SQLite 冲突', () => {
    expect(isDuplicateKey(wrapped(driverError({ code: '23505' })))).toBe(true);
    expect(
      isDuplicateKey(wrapped(driverError({ code: 'ER_DUP_ENTRY', errno: 1062 }))),
    ).toBe(true);
    expect(isDuplicateKey(wrapped(driverError({ errno: 1062 })))).toBe(true);
    expect(
      isDuplicateKey(wrapped(driverError({ code: 'SQLITE_CONSTRAINT_UNIQUE' }))),
    ).toBe(true);
    expect(
      isDuplicateKey(
        wrapped(
          driverError({
            code: 'SQLITE_CONSTRAINT',
            extendedCode: 'SQLITE_CONSTRAINT_UNIQUE',
          }),
        ),
      ),
    ).toBe(true);
    expect(
      isDuplicateKey(wrapped(driverError({ code: 'SQLITE_CONSTRAINT_PRIMARYKEY' }))),
    ).toBe(true);
  });

  test('识别未包装的驱动错误，以及 D1 纯 message', () => {
    expect(isDuplicateKey(driverError({ code: '23505' }))).toBe(true);
    expect(isDuplicateKey(new Error('UNIQUE constraint failed: users.email'))).toBe(true);
  });

  test('不识别中间件改写后的错误', () => {
    const cause = wrapped(driverError({ code: '23505' }));
    const rewritten = new DrizzleUniqueConstraintError('记录已存在', cause);
    expect(isDuplicateKey(rewritten)).toBe(false);
  });

  test('cause 再套一层仍能识别', () => {
    const inner = driverError({ code: '23505' });
    const mid = new Error('mid', { cause: inner });
    expect(isDuplicateKey(wrapped(mid))).toBe(true);
  });

  test.each([
    ['普通 Error', new Error('nope')],
    ['字符串', 'boom'],
    ['null', null],
    ['undefined', undefined],
    ['数字', 409],
    ['外键', wrapped(driverError({ code: '23503' }))],
    ['SQLite 外键', wrapped(driverError({ code: 'SQLITE_CONSTRAINT_FOREIGNKEY' }))],
    ['非 Error 对象', { code: '23505', message: SECRET }],
  ] as const)('%s', (_label, value) => {
    expect(isDuplicateKey(value)).toBe(false);
  });

  test('包装错误的 params 含 UNIQUE 字样也不误判', () => {
    const error = wrapped(new Error('syntax error'), ['UNIQUE constraint failed']);
    expect(isDuplicateKey(error)).toBe(false);
  });

  test('环状 cause 不会死循环', () => {
    const error = new Error('loop');
    (error as Error & { cause: unknown }).cause = error;
    expect(isDuplicateKey(error)).toBe(false);
  });

  test('cause 链超过深度上限后停止', () => {
    let current: Error = driverError({ code: '23505' });
    for (let i = 0; i < 8; i += 1) {
      current = new Error(`wrap-${i}`, { cause: current });
    }
    expect(isDuplicateKey(current)).toBe(false);
  });

  test('cause 链上出现改写错误时停止', () => {
    const rewritten = new DrizzleUniqueConstraintError(
      '记录已存在',
      driverError({ code: '23505' }),
    );
    expect(isDuplicateKey(new Error('outer', { cause: rewritten }))).toBe(false);
  });

  test('cause 不是 Error 时停止', () => {
    expect(isDuplicateKey(new Error('outer', { cause: '23505' }))).toBe(false);
  });

  test('包装后的 D1 UNIQUE 文案仍能识别', () => {
    expect(
      isDuplicateKey(wrapped(new Error('UNIQUE constraint failed: users.email'))),
    ).toBe(true);
  });

  test('code / errno 类型不对时不误判', () => {
    expect(isDuplicateKey(driverError({ code: 23505 }))).toBe(false);
    expect(isDuplicateKey(driverError({ errno: '1062' }))).toBe(false);
    expect(
      isDuplicateKey(
        driverError({
          code: 'SQLITE_CONSTRAINT',
          extendedCode: 'SQLITE_CONSTRAINT_PRIMARYKEY',
        }),
      ),
    ).toBe(true);
  });
});

test('下游成功时把返回值传出去', async () => {
  await expect(invoke(drizzleUniqueConstraint(), async () => 'ok')).resolves.toBe('ok');
});

test('不传文案时使用通用文案，并不带上 SQL / params', async () => {
  const cause = wrapped(driverError({ code: '23505' }, `duplicate ${SECRET}`), [SECRET]);
  await expect(
    invoke(drizzleUniqueConstraint(), async () => Promise.reject(cause)),
  ).rejects.toSatisfy((error: unknown) => {
    expect(error).toBeInstanceOf(DrizzleUniqueConstraintError);
    expect(error).toMatchObject({
      name: 'DrizzleUniqueConstraintError',
      message: '记录已存在',
      statusCode: 409,
      expose: true,
      code: 'UNIQUE_CONSTRAINT',
      cause,
    });
    const typed = error as DrizzleUniqueConstraintError;
    expect(typed.message).toBe(i18n.t('record_already_exists'));
    expect(typed.message).not.toContain(SECRET);
    expect(typed.message).not.toContain('insert into');
    return true;
  });
});

test('传入字符串时原样作为文案', async () => {
  const cause = wrapped(driverError({ code: '23505' }));
  await expect(
    invoke(drizzleUniqueConstraint('邮箱已被占用'), async () => {
      throw cause;
    }),
  ).rejects.toMatchObject({ message: '邮箱已被占用', cause });
});

test('空字符串也按调用方文案使用', async () => {
  await expect(
    invoke(drizzleUniqueConstraint(''), async () => {
      throw wrapped(driverError({ code: '23505' }));
    }),
  ).rejects.toMatchObject({ message: '' });
});

describe('原样继续抛出', () => {
  test.each([
    ['普通 Error', new Error('nope')],
    ['外键', wrapped(driverError({ code: '23503' }))],
    ['字符串', 'boom'],
  ] as const)('%s', async (_label, cause) => {
    await expect(
      invoke(drizzleUniqueConstraint('不会用到'), async () => {
        throw cause;
      }),
    ).rejects.toBe(cause);
  });
});

test('跳过中间件时不改写唯一约束错误', async () => {
  const cause = wrapped(driverError({ code: '23505' }));
  await expect(
    compose([drizzleUniqueConstraint('邮箱已被占用').skip(true)])({}, async () => {
      throw cause;
    }),
  ).rejects.toBe(cause);
});

test('请求语言下使用对应通用文案', async () => {
  await ensureI18nLanguage('en-US');
  await I18n.provider('en-US', async () => {
    await expect(
      invoke(drizzleUniqueConstraint(), async () => {
        throw wrapped(driverError({ code: '23505' }));
      }),
    ).rejects.toMatchObject({ message: 'The record already exists' });
  });
});

test('懒加载语言也会给出非空通用文案', async () => {
  await ensureI18nLanguage('ja-JP');
  await I18n.provider('ja-JP', async () => {
    await expect(
      invoke(drizzleUniqueConstraint(), async () => {
        throw wrapped(driverError({ code: '23505' }));
      }),
    ).rejects.toMatchObject({ message: 'レコードは既に存在します' });
  });
});

test('每种语言都有非空的通用文案', async () => {
  const dir = new URL('../src/i18n/locales/', import.meta.url);
  const files = (await readdir(dir)).filter((file) => file.endsWith('.ts'));
  expect(files.length).toBeGreaterThan(60);

  for (const file of files) {
    const mod = (await import(new URL(file, dir).href)) as {
      default?: Record<string, unknown>;
      en?: Record<string, unknown>;
      zh?: Record<string, unknown>;
    };
    const dict = mod.default ?? mod.en ?? mod.zh;
    expect(dict?.['record_already_exists'], file).toEqual(expect.any(String));
    expect(String(dict?.['record_already_exists']).length, file).toBeGreaterThan(0);
  }
});
