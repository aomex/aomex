import { DbNull } from '@prisma/client/runtime/client';
import { expect, test } from 'vitest';
import { nullToDbNull } from '../src/null-to-db-null';

test('把指定字段的 null 换成 DbNull，其它字段不动', () => {
  const out = nullToDbNull({ title: 't', tags: null, summary: null }, ['tags']);
  expect(out).toEqual({ title: 't', tags: DbNull, summary: null });
});

test('非 null 字段保持原值', () => {
  const tags = ['a'];
  const out = nullToDbNull({ tags }, ['tags']);
  expect(out.tags).toBe(tags);
});
