import {
  IntValidator,
  rule,
  schema,
  toDocument,
  toValidator,
  validate,
  Validator,
} from '@aomex/common';
import {
  bigint,
  boolean,
  integer,
  json,
  jsonb,
  line,
  pgTable,
  point,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { json as mysqlJson, mysqlTable } from 'drizzle-orm/mysql-core';
import { sqliteTable, text as sqliteText } from 'drizzle-orm/sqlite-core';
import { int, json as ssJson, singlestoreTable } from 'drizzle-orm/singlestore-core';
import { describe, expect, test } from 'vitest';
import { drizzleInput, drizzleOutput } from '../src/schema';
import {
  columnValidatorKey,
  readColumnValidator,
  withValidator,
} from '../src/with-validator';

const detailsRule = rule.object({
  a: rule.int(),
});
const flagRule = rule.enum(['on', 'off']);

describe('withValidator', () => {
  test('pg json / jsonb：嵌套校验与字段表 / schema', async () => {
    const rows = pgTable('json_rows', {
      unnamed: withValidator(json().notNull(), detailsRule),
      named: withValidator(json('named_details').notNull(), detailsRule),
      binary: withValidator(jsonb().notNull(), detailsRule),
      namedBin: withValidator(jsonb('named_bin'), detailsRule),
      tags: withValidator(json().notNull(), rule.array(rule.string())),
      items: withValidator(json().array().notNull(), rule.array(detailsRule)),
      raw: withValidator(json().notNull(), rule.string()),
      fields: withValidator(json().notNull(), { a: rule.int() }),
      fromSchema: withValidator(json().notNull(), schema({ a: rule.int() })),
    });

    const input = drizzleInput(rows);
    await expect(
      validate(
        {
          unnamed: { a: 1 },
          named: { a: 2 },
          binary: { a: 3 },
          tags: ['a'],
          items: [{ a: 4 }],
          raw: 'plain',
          fields: { a: 5 },
          fromSchema: { a: 6 },
        },
        input,
      ),
    ).resolves.toMatchObject({ unnamed: { a: 1 }, raw: 'plain' });

    await expect(
      validate(
        {
          unnamed: { a: 'x' },
          named: { a: 2 },
          binary: { a: 3 },
          tags: ['a'],
          items: [{ a: 4 }],
          raw: 'plain',
          fields: { a: 5 },
          fromSchema: { a: 6 },
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          unnamed: { a: 1 },
          named: { a: 2 },
          binary: { a: 3 },
          tags: [1],
          items: [{ a: 4 }],
          raw: 'plain',
          fields: { a: 5 },
          fromSchema: { a: 6 },
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          unnamed: { a: 1 },
          named: { a: 2 },
          binary: { a: 3 },
          namedBin: { a: 9 },
          tags: ['a'],
          items: [{ a: 4 }],
          raw: 1,
          fields: { a: 5 },
          fromSchema: { a: 6 },
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          unnamed: { a: 1 },
          named: { a: 2 },
          binary: { a: 3 },
          tags: ['a'],
          items: [{ a: 'x' }],
          raw: 'plain',
          fields: { a: 5 },
          fromSchema: { a: 6 },
        },
        input,
      ),
    ).rejects.toThrow();

    const output = drizzleOutput(rows);
    await expect(
      validate(
        {
          unnamed: { a: 1 },
          named: { a: 2 },
          binary: { a: 3 },
          namedBin: null,
          tags: ['a'],
          items: [{ a: 4 }],
          raw: 'plain',
          fields: { a: 5 },
          fromSchema: { a: 6 },
        },
        output,
      ),
    ).resolves.toMatchObject({ namedBin: null });
    await expect(
      validate(
        {
          unnamed: { a: 1 },
          named: { a: 2 },
          binary: { b: 3 },
          namedBin: null,
          tags: ['a'],
          items: [{ a: 4 }],
          raw: 'plain',
          fields: { a: 5 },
          fromSchema: { a: 6 },
        },
        output,
      ),
    ).rejects.toThrow();
  });

  test('text 枚举、notNull 与默认值都在包装前完成', async () => {
    const rows = pgTable('flag_rows', {
      id: integer('id').primaryKey(),
      flag: withValidator(text('flag').notNull(), flagRule),
      late: withValidator(text('late').notNull(), flagRule),
      details: withValidator(json('details').default({ a: 0 }), detailsRule),
    });

    await expect(
      validate({ id: 1, flag: 'on', late: 'off' }, drizzleInput(rows)),
    ).resolves.toMatchObject({ flag: 'on', late: 'off' });
    await expect(
      validate({ id: 1, flag: 'maybe', late: 'off' }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ id: 1, flag: 'on', late: 'maybe' }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ id: 1, flag: 'on', late: 'off', details: { a: 1 } }, drizzleInput(rows)),
    ).resolves.toMatchObject({ details: { a: 1 } });
    await expect(
      validate(
        { id: 1, flag: 'on', late: 'off', details: { a: 'x' } },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
  });

  test('数组列自身挂校验器', async () => {
    const rows = pgTable('tag_rows', {
      tags: withValidator(text('tags').array().notNull(), rule.array(flagRule)),
    });
    await expect(validate({ tags: ['on'] }, drizzleInput(rows))).resolves.toEqual({
      tags: ['on'],
    });
    await expect(validate({ tags: ['maybe'] }, drizzleInput(rows))).rejects.toThrow();
  });

  test('标记读取', () => {
    expect(readColumnValidator({})).toBeUndefined();
    expect(readColumnValidator({ config: null })).toBeUndefined();
    expect(
      readColumnValidator({ config: { [columnValidatorKey]: 'nope' } }),
    ).toBeUndefined();
    expect(readColumnValidator({ config: { [columnValidatorKey]: detailsRule } })).toBe(
      detailsRule,
    );
  });

  test('mysql / sqlite / singlestore 挂校验器', async () => {
    const mysqlRows = mysqlTable('mysql_json_rows', {
      meta: withValidator(mysqlJson().notNull(), detailsRule),
      named: withValidator(mysqlJson('named_meta').notNull(), detailsRule),
    });
    await expect(
      validate({ meta: { a: 1 }, named: { a: 2 } }, drizzleInput(mysqlRows)),
    ).resolves.toMatchObject({ meta: { a: 1 } });
    await expect(
      validate({ meta: { a: 'x' }, named: { a: 2 } }, drizzleInput(mysqlRows)),
    ).rejects.toThrow();

    const sqliteRows = sqliteTable('sqlite_json_rows', {
      meta: withValidator(sqliteText({ mode: 'json' }).notNull(), detailsRule),
      named: withValidator(
        sqliteText('named_meta', { mode: 'json' }).notNull(),
        detailsRule,
      ),
    });
    await expect(
      validate({ meta: { a: 1 }, named: { a: 2 } }, drizzleInput(sqliteRows)),
    ).resolves.toMatchObject({ named: { a: 2 } });
    await expect(
      validate({ meta: { a: 'x' }, named: { a: 2 } }, drizzleInput(sqliteRows)),
    ).rejects.toThrow();

    const ssRows = singlestoreTable('ss_json_rows', {
      id: int('id'),
      meta: withValidator(ssJson('meta').notNull(), detailsRule),
      token: withValidator(ssJson().notNull(), detailsRule),
    });
    await expect(
      validate({ meta: { a: 1 }, token: { a: 2 } }, drizzleInput(ssRows)),
    ).resolves.toMatchObject({ meta: { a: 1 } });
    await expect(
      validate({ meta: { a: false }, token: { a: 2 } }, drizzleInput(ssRows)),
    ).rejects.toThrow();
  });

  test('标量列、再次挂校验器与空对象', async () => {
    const rows = pgTable('scalar_rows', {
      ok: withValidator(boolean('ok').notNull(), rule.boolean()),
      n: withValidator(integer('n').notNull(), rule.int()),
      qty: withValidator(integer('qty').notNull(), rule.number()),
      created: withValidator(timestamp('created').notNull(), rule.date()),
      big: withValidator(bigint('big', { mode: 'bigint' }).notNull(), rule.bigint()),
      maybe: withValidator(boolean('maybe'), rule.boolean()),
      meta: withValidator(json('meta').$type<{ a: number }>().notNull(), detailsRule),
      flag: withValidator(
        text('flag').$type<'on' | 'off' | 'maybe'>().notNull(),
        flagRule,
      ),
      emptyJson: withValidator(json('empty_json').notNull(), {}),
      emptyObj: withValidator(json('empty_obj').notNull(), rule.object()),
    });

    const created = new Date('2020-01-02T00:00:00.000Z');
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 2,
          created,
          big: 3n,
          meta: { a: 1 },
          flag: 'on',
          emptyJson: { extra: 1 },
          emptyObj: { extra: 1 },
        },
        drizzleInput(rows),
      ),
    ).resolves.toMatchObject({ ok: true, n: 2, qty: 2, flag: 'on' });
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 2,
          created,
          big: 3n,
          maybe: false,
          meta: { a: 1 },
          flag: 'on',
          emptyJson: {},
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).resolves.toMatchObject({ maybe: false });
    await expect(
      validate(
        {
          ok: 'yes',
          n: 2,
          qty: 2,
          created,
          big: 3n,
          meta: { a: 1 },
          flag: 'on',
          emptyJson: {},
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ok: true,
          n: 1.5,
          qty: 2,
          created,
          big: 3n,
          meta: { a: 1 },
          flag: 'on',
          emptyJson: {},
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 2,
          created: true,
          big: 3n,
          meta: { a: 1 },
          flag: 'on',
          emptyJson: {},
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 2,
          created,
          big: true,
          meta: { a: 1 },
          flag: 'on',
          emptyJson: {},
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 2,
          created,
          big: 3n,
          meta: { a: 'x' },
          flag: 'on',
          emptyJson: {},
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 2,
          created,
          big: 3n,
          meta: { a: 1 },
          flag: 'maybe',
          emptyJson: {},
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 2,
          created,
          big: 3n,
          meta: { a: 1 },
          flag: 'on',
          emptyJson: 1,
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 2,
          created,
          big: 3n,
          meta: { a: 1 },
          flag: 'on',
          emptyJson: {},
          emptyObj: [],
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 'x',
          created,
          big: 3n,
          meta: { a: 1 },
          flag: 'on',
          emptyJson: {},
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 2,
          created,
          big: 3n,
          maybe: 'yes',
          meta: { a: 1 },
          flag: 'on',
          emptyJson: {},
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ok: true,
          n: 2,
          qty: 1.5,
          created,
          big: 3n,
          meta: { a: 1 },
          flag: 'on',
          emptyJson: {},
          emptyObj: {},
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
  });

  test('挂校验器后仍保留列自身约束', async () => {
    const rows = pgTable('constraint_rows', {
      age: withValidator(integer('age').notNull(), rule.int()),
      qty: withValidator(integer('qty').notNull(), rule.number()),
      email: withValidator(varchar('email', { length: 8 }).notNull(), rule.string()),
      uid: withValidator(uuid('uid').notNull(), rule.string()),
      codes: withValidator(text('codes').array(2).notNull(), rule.array(rule.string())),
    });
    const input = drizzleInput(rows);
    const ok = {
      age: 1,
      qty: 2,
      email: 'a@b.c',
      uid: '550e8400-e29b-41d4-a716-446655440000',
      codes: ['a', 'b'],
    };
    await expect(validate(ok, input)).resolves.toMatchObject({ age: 1, qty: 2 });
    await expect(validate({ ...ok, age: 2147483648 }, input)).rejects.toThrow();
    await expect(validate({ ...ok, qty: 1.5 }, input)).rejects.toThrow();
    await expect(validate({ ...ok, email: 'too-long-email' }, input)).rejects.toThrow();
    await expect(validate({ ...ok, uid: 'not-uuid' }, input)).rejects.toThrow();
    await expect(validate({ ...ok, codes: ['a', 'b', 'c'] }, input)).rejects.toThrow();
    expect(JSON.stringify(toDocument(input))).toContain('2147483647');
    expect(Validator.has(toValidator(input), IntValidator)).toBe(true);
  });

  test('point / line 对象列挂校验器后仍保留形状', async () => {
    const xy = rule.object({ x: rule.number(), y: rule.number() });
    const abc = rule.object({
      a: rule.number(),
      b: rule.number(),
      c: rule.number(),
    });
    const rows = pgTable('shape_mark_rows', {
      ptxy: withValidator(point('ptxy', { mode: 'xy' }).notNull(), xy),
      lnabc: withValidator(line('lnabc', { mode: 'abc' }).notNull(), abc),
    });
    const input = drizzleInput(rows);
    await expect(
      validate({ ptxy: { x: 1, y: 2 }, lnabc: { a: 1, b: 2, c: 3 } }, input),
    ).resolves.toMatchObject({ ptxy: { x: 1, y: 2 } });
    await expect(
      validate({ ptxy: { x: 1 }, lnabc: { a: 1, b: 2, c: 3 } }, input),
    ).rejects.toThrow();
    await expect(
      validate({ ptxy: { x: 1, y: 2 }, lnabc: { a: 1, b: 2 } }, input),
    ).rejects.toThrow();
  });

  test('可空 / 可选列挂校验器后仍接受缺省与 null', async () => {
    const rows = pgTable('optional_mark_rows', {
      flag: withValidator(text('flag'), flagRule),
      details: withValidator(json('details'), detailsRule),
      meta: json('meta'),
      qty: withValidator(integer('qty').notNull().default(1), rule.number()),
    });
    const input = drizzleInput(rows);
    await expect(validate({}, input)).resolves.toEqual({});
    await expect(
      validate({ flag: null, details: null, meta: null }, input),
    ).resolves.toMatchObject({
      flag: null,
      details: null,
      meta: null,
    });
    await expect(
      validate({ flag: 'on', details: { a: 1 }, meta: { a: 1 }, qty: 2 }, input),
    ).resolves.toMatchObject({ flag: 'on', details: { a: 1 }, qty: 2 });
    await expect(validate({ flag: 'maybe' }, input)).rejects.toThrow();
    await expect(validate({ details: { a: 'x' } }, input)).rejects.toThrow();
    await expect(validate({ details: 1 }, input)).rejects.toThrow();
    await expect(validate({ meta: '' }, input)).rejects.toThrow();
    await expect(validate({ qty: 1.5 }, input)).rejects.toThrow();
  });

  test('默认空串列挂上校验器后，空串仍按标记规则处理', async () => {
    const rows = pgTable('empty_default_mark_rows', {
      plain: text('plain').notNull().default(''),
      kept: withValidator(
        text('kept').notNull().default(''),
        rule.string().allowEmptyString(),
      ),
      rejected: withValidator(text('rejected').notNull().default(''), rule.string()),
      flagged: withValidator(
        text('flagged').notNull().default(''),
        rule.enum(['on', 'off']),
      ),
    });
    const input = drizzleInput(rows);
    await expect(validate({ plain: '' }, input)).resolves.toMatchObject({ plain: '' });
    await expect(validate({ kept: '' }, input)).resolves.toMatchObject({ kept: '' });
    await expect(validate({ rejected: '' }, input)).rejects.toThrow();
    await expect(validate({ flagged: '' }, input)).rejects.toThrow();
    await expect(validate({ rejected: 'n' }, input)).resolves.toMatchObject({
      rejected: 'n',
    });
    await expect(validate({}, input)).resolves.toEqual({});
  });
});
