import { rule, schema, toDocument, validate } from '@aomex/common';
import { ColumnBuilder, is, type Column } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';
import { mysqlField, mysqlTable } from '../src/mysql';
import { pgField, pgTable } from '../src/pg';
import { sqliteField, sqliteTable } from '../src/sqlite';
import { singlestoreField, singlestoreTable } from '../src/singlestore';
import { drizzleInput, drizzleOutput, DrizzleSchema } from '../src/schema';
import { columnMarkKey, readColumnMark } from '../src/column-extension';
import * as drizzleRoot from '../src/index';

const detailsRule = rule.object({
  a: rule.int(),
});

describe('field', () => {
  test('json / jsonb：对象、数组、字段表与 schema', async () => {
    const rows = pgTable('json_rows', {
      unnamed: pgField.json().struct(detailsRule).notNull(),
      named: pgField.json('named_details').struct(detailsRule).notNull(),
      binary: pgField.jsonb().struct(detailsRule).notNull(),
      namedBin: pgField.jsonb('named_bin').struct(detailsRule),
      tags: pgField.json().struct(rule.array(rule.string())).notNull(),
      items: pgField.json().array().struct(rule.array(detailsRule)).notNull(),
      raw: pgField.json().struct(rule.string()).notNull(),
      fields: pgField.json().struct({ a: rule.int() }).notNull(),
      fromSchema: pgField
        .json()
        .struct(schema({ a: rule.int() }))
        .notNull(),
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
  });

  test('text 枚举、notNull 与默认值都可以在扩展前后完成', async () => {
    const rows = pgTable('flag_rows', {
      id: pgField.integer('id').primaryKey(),
      flag: pgField.text('flag').enum(['on', 'off']).notNull(),
      late: pgField.text('late').notNull().enum(['on', 'off']),
      details: pgField.json('details').default({ a: 0 }).struct(detailsRule),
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

  test('数组列自身挂枚举或形态，扩展后再 array 也会带上标记', async () => {
    const rows = pgTable('tag_rows', {
      tags: pgField.text('tags').array().enum(['on', 'off']).notNull(),
      emails: pgField.text('emails').array().shape('email').notNull(),
      codes: pgField.integer('codes').array(2).enum([1, 2]).notNull(),
      copied: pgField.text('copied').enum(['on', 'off']).array().notNull(),
      shaped: pgField.text('shaped').shape('email').array().notNull(),
      metas: pgField.json('metas').struct(detailsRule).array().notNull(),
      plain: pgField.text('plain').array().notNull(),
    });
    await expect(
      validate(
        {
          tags: ['on'],
          emails: ['neo@example.com'],
          codes: [1, 2],
          copied: ['off'],
          shaped: ['neo@example.com'],
          metas: [{ a: 1 }],
          plain: ['x'],
        },
        drizzleInput(rows),
      ),
    ).resolves.toEqual({
      tags: ['on'],
      emails: ['neo@example.com'],
      codes: [1, 2],
      copied: ['off'],
      shaped: ['neo@example.com'],
      metas: [{ a: 1 }],
      plain: ['x'],
    });
    await expect(
      validate(
        {
          tags: ['maybe'],
          emails: ['neo@example.com'],
          codes: [1, 2],
          copied: ['off'],
          shaped: ['neo@example.com'],
          metas: [{ a: 1 }],
          plain: ['x'],
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          tags: ['on'],
          emails: ['nope'],
          codes: [1, 2],
          copied: ['off'],
          shaped: ['neo@example.com'],
          metas: [{ a: 1 }],
          plain: ['x'],
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          tags: ['on'],
          emails: ['neo@example.com'],
          codes: [1],
          copied: ['off'],
          shaped: ['neo@example.com'],
          metas: [{ a: 1 }],
          plain: ['x'],
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          tags: ['on'],
          emails: ['neo@example.com'],
          codes: [1, 2],
          copied: ['maybe'],
          shaped: ['neo@example.com'],
          metas: [{ a: 1 }],
          plain: ['x'],
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          tags: ['on'],
          emails: ['neo@example.com'],
          codes: [1, 2],
          copied: ['off'],
          shaped: ['nope'],
          metas: [{ a: 1 }],
          plain: ['x'],
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          tags: ['on'],
          emails: ['neo@example.com'],
          codes: [1, 2],
          copied: ['off'],
          shaped: ['neo@example.com'],
          metas: [{ a: 'x' }],
          plain: ['x'],
        },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
  });

  test('多维数组把 shape / enum / struct 落到最内层元素', async () => {
    const rows = pgTable('nested_array_rows', {
      enums: pgField.text('enums').enum(['a', 'b']).array().array().notNull(),
      emails: pgField.text('emails').shape('email').array().array().notNull(),
      tagged: pgField.text('tagged').array().enum(['a', 'b']).array().notNull(),
      shaped: pgField.text('shaped').array().shape('email').array().notNull(),
      nestedEnum: pgField.text('nested_enum').array().array().enum(['a', 'b']).notNull(),
      nestedShape: pgField.text('nested_shape').array().array().shape('email').notNull(),
      codes: pgField.integer('codes').array().array().enum([1, 2]).notNull(),
      limited: pgField
        .varchar('limited', { length: 2 })
        .array()
        .array()
        .enum(['on', 'off'])
        .notNull(),
      jsons: pgField.json('jsons').struct(detailsRule).array().array().notNull(),
      jsonArr: pgField
        .json('json_arr')
        .struct(rule.array(rule.string()))
        .array()
        .notNull(),
      nestedJson: pgField
        .json('nested_json')
        .array()
        .array()
        .struct(rule.array(rule.array(detailsRule)))
        .notNull(),
      cube: pgField.text('cube').array().array().array().enum(['a', 'b']).notNull(),
    });
    const ok = {
      enums: [['a']],
      emails: [['neo@example.com']],
      tagged: [['b']],
      shaped: [['neo@example.com']],
      nestedEnum: [['a']],
      nestedShape: [['neo@example.com']],
      codes: [[1]],
      limited: [['on']],
      jsons: [[{ a: 1 }]],
      jsonArr: [['x']],
      nestedJson: [[{ a: 1 }]],
      cube: [[['a']]],
    };
    await expect(validate(ok, drizzleInput(rows))).resolves.toEqual(ok);
    await expect(
      validate({ ...ok, enums: [['c']] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...ok, emails: [['nope']] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...ok, tagged: [['c']] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...ok, shaped: [['nope']] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...ok, nestedEnum: [['c']] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...ok, nestedShape: [['nope']] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(validate({ ...ok, codes: [[3]] }, drizzleInput(rows))).rejects.toThrow();
    await expect(
      validate({ ...ok, limited: [['off']] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...ok, jsons: [[{ a: 'x' }]] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...ok, jsonArr: [[1]] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...ok, nestedJson: [[{ a: 'x' }]] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...ok, cube: [[['c']]] }, drizzleInput(rows)),
    ).rejects.toThrow();
  });

  test('数组列挂扩展后仍校验元素自身约束', async () => {
    const rows = pgTable('array_inherent_rows', {
      tags: pgField.varchar('tags', { length: 2 }).array().enum(['on', 'off']).notNull(),
      codes: pgField.smallint('codes').array().enum([1, 99999]).notNull(),
      copied: pgField
        .varchar('copied', { length: 2 })
        .enum(['on', 'off'])
        .array()
        .notNull(),
    });
    await expect(
      validate({ tags: ['on'], codes: [1], copied: ['on'] }, drizzleInput(rows)),
    ).resolves.toEqual({ tags: ['on'], codes: [1], copied: ['on'] });
    await expect(
      validate({ tags: ['off'], codes: [1], copied: ['on'] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ tags: ['on'], codes: [99999], copied: ['on'] }, drizzleInput(rows)),
    ).rejects.toThrow();
    await expect(
      validate({ tags: ['on'], codes: [1], copied: ['off'] }, drizzleInput(rows)),
    ).rejects.toThrow();
  });

  test('sqlite 默认 blob 按 buffer 校验，json 模式才接受结构', async () => {
    const rows = sqliteTable('sqlite_blob_rows', {
      raw: sqliteField.blob('raw').notNull(),
      named: sqliteField.blob().notNull(),
      json: sqliteField.blob('json_blob', { mode: 'json' }).struct(detailsRule).notNull(),
    });
    await expect(
      validate(
        { raw: Buffer.from('a'), named: Buffer.from('b'), json: { a: 1 } },
        drizzleInput(rows),
      ),
    ).resolves.toMatchObject({ json: { a: 1 } });
    await expect(
      validate(
        { raw: { a: 1 }, named: Buffer.from('b'), json: { a: 1 } },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        { raw: Buffer.from('a'), named: Buffer.from('b'), json: { a: 'x' } },
        drizzleInput(rows),
      ),
    ).rejects.toThrow();
  });

  test('数组列缺少 baseColumn 时仍按扩展校验元素', async () => {
    const validator = DrizzleSchema['markedValidator'](
      { columnType: 'PgArray', dataType: 'array' } as Column,
      rule.any(),
      { kind: 'enum', values: ['on'] },
    );
    await expect(validate(['on'], validator)).resolves.toEqual(['on']);
    await expect(validate(['off'], validator)).rejects.toThrow();
  });

  test('标记读取、$type 隐藏与 builder 识别', () => {
    expect(readColumnMark({})).toBeUndefined();
    expect(readColumnMark({ config: null })).toBeUndefined();
    expect(readColumnMark({ config: { [columnMarkKey]: 'nope' } })).toBeUndefined();
    expect(
      readColumnMark({ config: { [columnMarkKey]: { kind: 'other' } } }),
    ).toBeUndefined();
    expect(
      readColumnMark({
        config: { [columnMarkKey]: { kind: 'shape', shape: 'email' } },
      }),
    ).toEqual({ kind: 'shape', shape: 'email' });

    const email = pgField.text('email').shape('email');
    expect('shape' in email).toBe(true);
    expect('enum' in email).toBe(true);
    expect('struct' in email).toBe(true);
    expect('notNull' in email).toBe(true);
    expect(is(email, ColumnBuilder)).toBe(true);
    expect(email).toBeInstanceOf(ColumnBuilder);
    expect(email.notNull()).toBe(email.notNull());
    expect(readColumnMark(email)).toEqual({ kind: 'shape', shape: 'email' });
    expect('pgField' in drizzleRoot).toBe(false);
    expect('mysqlField' in drizzleRoot).toBe(false);
    expect('sqliteField' in drizzleRoot).toBe(false);
    expect('singlestoreField' in drizzleRoot).toBe(false);
    expect('pgTable' in drizzleRoot).toBe(false);
    expect('mysqlTable' in drizzleRoot).toBe(false);
    expect('sqliteTable' in drizzleRoot).toBe(false);
    expect('singlestoreTable' in drizzleRoot).toBe(false);
  });

  test('mysql / sqlite / singlestore json 结构', async () => {
    const mysqlRows = mysqlTable('mysql_json_rows', {
      meta: mysqlField.json().struct(detailsRule).notNull(),
      named: mysqlField.json('named_meta').struct(detailsRule).notNull(),
    });
    await expect(
      validate({ meta: { a: 1 }, named: { a: 2 } }, drizzleInput(mysqlRows)),
    ).resolves.toMatchObject({ meta: { a: 1 } });
    await expect(
      validate({ meta: { a: 'x' }, named: { a: 2 } }, drizzleInput(mysqlRows)),
    ).rejects.toThrow();

    const sqliteRows = sqliteTable('sqlite_json_rows', {
      meta: sqliteField.text({ mode: 'json' }).struct(detailsRule).notNull(),
      named: sqliteField
        .text('named_meta', { mode: 'json' })
        .struct(detailsRule)
        .notNull(),
    });
    await expect(
      validate({ meta: { a: 1 }, named: { a: 2 } }, drizzleInput(sqliteRows)),
    ).resolves.toMatchObject({ named: { a: 2 } });
    await expect(
      validate({ meta: { a: 'x' }, named: { a: 2 } }, drizzleInput(sqliteRows)),
    ).rejects.toThrow();

    const ssRows = singlestoreTable('ss_json_rows', {
      meta: singlestoreField.json('meta').struct(detailsRule).notNull(),
      token: singlestoreField.json().struct(detailsRule).notNull(),
    });
    await expect(
      validate({ meta: { a: 1 }, token: { a: 2 } }, drizzleInput(ssRows)),
    ).resolves.toMatchObject({ token: { a: 2 } });
    await expect(
      validate({ meta: { a: 'x' }, token: { a: 2 } }, drizzleInput(ssRows)),
    ).rejects.toThrow();
  });

  test('字符串形态与数字枚举', async () => {
    const role = { Admin: 'admin', User: 'user' } as const;
    const rows = pgTable('shape_rows', {
      email: pgField.varchar('email', { length: 32 }).shape('email').notNull(),
      homepage: pgField.text('homepage').shape('url').notNull(),
      uid: pgField.text('uid').shape('ulid').notNull(),
      ip: pgField.text('ip').shape('ip', 'v4').notNull(),
      digest: pgField.text('digest').shape('hash', 'sha256').notNull(),
      role: pgField.text('role').enum(role).notNull(),
      qty: pgField.integer('qty').enum([1, 2, 3]).notNull(),
    });
    const input = drizzleInput(rows);
    const ok = {
      email: 'neo@example.com',
      homepage: 'https://aomex.js.org',
      uid: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      ip: '127.0.0.1',
      digest: 'a'.repeat(64),
      role: 'admin',
      qty: 2,
    };
    await expect(validate(ok, input)).resolves.toMatchObject({ role: 'admin', qty: 2 });
    await expect(validate({ ...ok, email: 'not-email' }, input)).rejects.toThrow();
    await expect(validate({ ...ok, homepage: 'not-url' }, input)).rejects.toThrow();
    await expect(validate({ ...ok, uid: 'short' }, input)).rejects.toThrow();
    await expect(validate({ ...ok, ip: 'not-ip' }, input)).rejects.toThrow();
    await expect(validate({ ...ok, digest: 'zz' }, input)).rejects.toThrow();
    await expect(validate({ ...ok, role: 'guest' }, input)).rejects.toThrow();
    await expect(validate({ ...ok, qty: 4 }, input)).rejects.toThrow();
    await expect(
      validate({ ...ok, email: 'very-long-local-part-name@example.com' }, input),
    ).rejects.toThrow();
    expect(JSON.stringify(toDocument(input))).toContain('email');
  });

  test('可空 / 可选列扩展后仍接受缺省与 null', async () => {
    const rows = pgTable('optional_mark_rows', {
      flag: pgField.text('flag').enum(['on', 'off']),
      details: pgField.json('details').struct(detailsRule),
      email: pgField.text('email').shape('email'),
      meta: pgField.json('meta'),
    });
    const input = drizzleInput(rows);
    await expect(validate({}, input)).resolves.toEqual({});
    await expect(
      validate({ flag: null, details: null, email: null, meta: null }, input),
    ).resolves.toMatchObject({
      flag: null,
      details: null,
      email: null,
      meta: null,
    });
    await expect(
      validate(
        { flag: 'on', details: { a: 1 }, email: 'neo@example.com', meta: { a: 1 } },
        input,
      ),
    ).resolves.toMatchObject({ flag: 'on', details: { a: 1 } });
    await expect(validate({ flag: 'maybe' }, input)).rejects.toThrow();
    await expect(validate({ details: { a: 'x' } }, input)).rejects.toThrow();
    await expect(validate({ email: 'nope' }, input)).rejects.toThrow();
    await expect(validate({ meta: '' }, input)).rejects.toThrow();
  });

  test('enum / struct 会收窄后续 default，空结构仍可用', async () => {
    const rows = pgTable('retyped', {
      meta: pgField.json('meta').struct(detailsRule).notNull(),
      flag: pgField.text('flag').enum(['on', 'off']).notNull(),
      emptyJson: pgField.json('empty_json').struct({}).notNull(),
      emptyObj: pgField.json('empty_obj').struct(rule.object()).notNull(),
    });
    const input = drizzleInput(rows);
    await expect(
      validate({ meta: { a: 1 }, flag: 'on', emptyJson: {}, emptyObj: {} }, input),
    ).resolves.toMatchObject({ flag: 'on' });
    await expect(
      validate({ meta: { a: 'x' }, flag: 'on', emptyJson: {}, emptyObj: {} }, input),
    ).rejects.toThrow();
    await expect(
      validate({ meta: { a: 1 }, flag: 'maybe', emptyJson: {}, emptyObj: {} }, input),
    ).rejects.toThrow();
  });

  test('方言工厂、pgEnum 与 customType 都能建表', () => {
    const mood = pgField.pgEnum('field_mood', ['sad', 'ok']);
    expect(mood.enumName).toBe('field_mood');
    expect(mood.enumValues).toEqual(['sad', 'ok']);
    const moodObj = pgField.pgEnum('field_mood_obj', { Sad: 'sad', Ok: 'ok' });
    expect(moodObj.enumValues).toEqual(['sad', 'ok']);

    const custom = pgField.customType<{ data: string }>({
      dataType() {
        return 'text';
      },
    });

    const rows = pgTable('pg_factory_rows', {
      id: pgField.serial('id').primaryKey(),
      small: pgField.smallint(),
      big: pgField.bigint({ mode: 'bigint' }),
      flag: pgField.boolean(),
      code: pgField.char({ length: 2 }),
      cidr: pgField.cidr(),
      created: pgField.date(),
      amount: pgField.decimal(),
      ratio: pgField.doublePrecision(),
      inet: pgField.inet(),
      span: pgField.interval(),
      mac: pgField.macaddr(),
      mac8: pgField.macaddr8(),
      score: pgField.numeric({ mode: 'number' }),
      point: pgField.point(),
      real: pgField.real(),
      smallserial: pgField.smallserial(),
      bigserial: pgField.bigserial({ mode: 'number' }),
      at: pgField.time(),
      ts: pgField.timestamp({ mode: 'string' }),
      uid: pgField.uuid(),
      mood: mood(),
      moodObj: moodObj('mood_obj'),
      custom: custom('custom_col'),
      bits: pgField.bit({ dimensions: 3 }),
      half: pgField.halfvec({ dimensions: 3 }),
      sparse: pgField.sparsevec({ dimensions: 3 }),
      vec: pgField.vector({ dimensions: 3 }),
      geo: pgField.geometry(),
      line: pgField.line(),
    });
    expect(rows.id.columnType).toBe('PgSerial');
    expect(rows.custom.columnType).toBe('PgCustomColumn');

    const mysqlRows = mysqlTable('mysql_factory_rows', {
      id: mysqlField.serial('id').primaryKey(),
      qty: mysqlField.int({ unsigned: true }),
      tiny: mysqlField.tinyint(),
      small: mysqlField.smallint(),
      medium: mysqlField.mediumint(),
      big: mysqlField.bigint({ mode: 'number' }),
      flag: mysqlField.boolean(),
      code: mysqlField.char({ length: 2 }),
      title: mysqlField.varchar({ length: 16 }),
      body: mysqlField.text(),
      tinyBody: mysqlField.tinytext(),
      mediumBody: mysqlField.mediumtext(),
      longBody: mysqlField.longtext(),
      raw: mysqlField.binary(),
      rawVar: mysqlField.varbinary({ length: 8 }),
      amount: mysqlField.decimal(),
      ratio: mysqlField.double(),
      score: mysqlField.float(),
      real: mysqlField.real(),
      day: mysqlField.date(),
      at: mysqlField.datetime(),
      ts: mysqlField.timestamp({ mode: 'string' }),
      clock: mysqlField.time(),
      year: mysqlField.year(),
      role: mysqlField.mysqlEnum(['admin', 'user']),
    });
    const mysqlCustom = mysqlField.customType<{ data: string }>({
      dataType() {
        return 'text';
      },
    });
    expect(mysqlCustom('custom_col').notNull()).toBeTruthy();
    expect(mysqlRows.qty.columnType).toBe('MySqlInt');

    const sqliteRows = sqliteTable('sqlite_factory_rows', {
      id: sqliteField.integer('id').primaryKey(),
      alias: sqliteField.int(),
      flag: sqliteField.integer({ mode: 'boolean' }),
      at: sqliteField.integer({ mode: 'timestamp' }),
      amount: sqliteField.numeric(),
      ratio: sqliteField.real(),
      raw: sqliteField.blob(),
      buf: sqliteField.blob({ mode: 'buffer' }),
    });
    const sqliteCustom = sqliteField.customType<{ data: string }>({
      dataType() {
        return 'text';
      },
    });
    expect(sqliteCustom('custom_col').notNull()).toBeTruthy();
    expect(sqliteRows.alias.columnType).toBe('SQLiteInteger');
    expect(sqliteRows.raw.dataType).toBe('buffer');
    expect(sqliteRows.buf.dataType).toBe('buffer');

    const ssRows = singlestoreTable('ss_factory_rows', {
      id: singlestoreField.serial('id').primaryKey(),
      qty: singlestoreField.int(),
      title: singlestoreField.varchar({ length: 8 }),
      role: singlestoreField.singlestoreEnum(['admin', 'user']),
      vec: singlestoreField.vector({ dimensions: 3 }),
    });
    const ssCustom = singlestoreField.customType<{ data: string }>({
      dataType() {
        return 'text';
      },
    });
    expect(ssCustom('custom_col').notNull()).toBeTruthy();
    expect(ssRows.qty.columnType).toBe('SingleStoreInt');
  });

  test('各方言字符串 / 数字 / json 扩展组合都能校验', async () => {
    const mysqlRows = mysqlTable('mysql_combo_rows', {
      email: mysqlField.varchar('email', { length: 64 }).shape('email').notNull(),
      code: mysqlField.char('code', { length: 1 }).enum(['Y', 'N']).notNull(),
      body: mysqlField.longtext('body').shape('url').notNull(),
      qty: mysqlField.int('qty').enum([1, 2, 3]).notNull(),
      year: mysqlField.year('year').enum([2024, 2025]).notNull(),
      meta: mysqlField.json('meta').struct(detailsRule).notNull(),
    });
    const mysqlOk = {
      email: 'neo@example.com',
      code: 'Y',
      body: 'https://aomex.js.org',
      qty: 2,
      year: 2024,
      meta: { a: 1 },
    };
    await expect(validate(mysqlOk, drizzleInput(mysqlRows))).resolves.toMatchObject(
      mysqlOk,
    );
    await expect(
      validate({ ...mysqlOk, email: 'nope' }, drizzleInput(mysqlRows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlOk, code: 'X' }, drizzleInput(mysqlRows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlOk, qty: 4 }, drizzleInput(mysqlRows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlOk, meta: { a: 'x' } }, drizzleInput(mysqlRows)),
    ).rejects.toThrow();

    const sqliteRows = sqliteTable('sqlite_combo_rows', {
      email: sqliteField.text('email').shape('email').notNull(),
      role: sqliteField.text('role').enum(['on', 'off']).notNull(),
      qty: sqliteField.integer('qty').enum([1, 2, 3]).notNull(),
      meta: sqliteField.text('meta', { mode: 'json' }).struct(detailsRule).notNull(),
      blobMeta: sqliteField
        .blob('blob_meta', { mode: 'json' })
        .struct(detailsRule)
        .notNull(),
    });
    const sqliteOk = {
      email: 'neo@example.com',
      role: 'on',
      qty: 3,
      meta: { a: 1 },
      blobMeta: { a: 2 },
    };
    await expect(validate(sqliteOk, drizzleInput(sqliteRows))).resolves.toMatchObject(
      sqliteOk,
    );
    await expect(
      validate({ ...sqliteOk, email: 'nope' }, drizzleInput(sqliteRows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...sqliteOk, role: 'maybe' }, drizzleInput(sqliteRows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...sqliteOk, blobMeta: { a: 'x' } }, drizzleInput(sqliteRows)),
    ).rejects.toThrow();
    await expect(validate(sqliteOk, drizzleOutput(sqliteRows))).resolves.toMatchObject(
      sqliteOk,
    );

    const ssRows = singlestoreTable('ss_combo_rows', {
      email: singlestoreField.varchar('email', { length: 64 }).shape('email').notNull(),
      code: singlestoreField.char('code').enum(['Y', 'N']).notNull(),
      uid: singlestoreField.tinytext('uid').shape('ulid').notNull(),
      qty: singlestoreField.smallint('qty').enum([1, 2]).notNull(),
      meta: singlestoreField.json('meta').struct(detailsRule).notNull(),
    });
    const ssOk = {
      email: 'neo@example.com',
      code: 'N',
      uid: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
      qty: 1,
      meta: { a: 1 },
    };
    await expect(validate(ssOk, drizzleInput(ssRows))).resolves.toMatchObject(ssOk);
    await expect(
      validate({ ...ssOk, uid: 'short' }, drizzleInput(ssRows)),
    ).rejects.toThrow();
    await expect(validate({ ...ssOk, qty: 3 }, drizzleInput(ssRows))).rejects.toThrow();

    const pgRows = pgTable('pg_combo_rows', {
      email: pgField.varchar('email', { length: 64 }).shape('email').notNull(),
      code: pgField.char('code', { length: 1 }).enum(['Y', 'N']).notNull(),
      score: pgField.real('score').enum([1.5, 2.5]).notNull(),
      tags: pgField.varchar('tags').array().enum(['on', 'off']).notNull(),
      emails: pgField.text('emails').shape('email').array().notNull(),
      meta: pgField.jsonb('meta').struct(detailsRule).array().notNull(),
    });
    const pgOk = {
      email: 'neo@example.com',
      code: 'Y',
      score: 1.5,
      tags: ['on'],
      emails: ['neo@example.com'],
      meta: [{ a: 1 }],
    };
    await expect(validate(pgOk, drizzleInput(pgRows))).resolves.toMatchObject(pgOk);
    await expect(
      validate({ ...pgOk, code: 'X' }, drizzleInput(pgRows)),
    ).rejects.toThrow();
    await expect(validate({ ...pgOk, score: 3 }, drizzleInput(pgRows))).rejects.toThrow();
    await expect(
      validate({ ...pgOk, emails: ['nope'] }, drizzleInput(pgRows)),
    ).rejects.toThrow();
    await expect(
      validate({ ...pgOk, meta: [{ a: 'x' }] }, drizzleInput(pgRows)),
    ).rejects.toThrow();
  });
});
