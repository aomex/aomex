import { ensureI18nLanguage, I18n, toDocument, validate } from '@aomex/common';
import { sql, type Column } from 'drizzle-orm';
import {
  bigint,
  bigserial,
  bit,
  boolean,
  char,
  cidr,
  customType,
  date,
  doublePrecision,
  geometry,
  halfvec,
  inet,
  integer,
  interval,
  json,
  jsonb,
  line,
  macaddr,
  macaddr8,
  numeric,
  pgEnum,
  pgTable,
  pgView,
  point,
  real,
  serial,
  smallint,
  smallserial,
  sparsevec,
  text,
  time,
  timestamp,
  uuid,
  varchar,
  vector,
} from 'drizzle-orm/pg-core';
import {
  bigint as mysqlBigint,
  binary,
  boolean as mysqlBoolean,
  char as mysqlChar,
  date as mysqlDate,
  datetime,
  decimal,
  double,
  float,
  int,
  json as mysqlJson,
  mediumint,
  mysqlEnum,
  mysqlTable,
  real as mysqlReal,
  serial as mysqlSerial,
  smallint as mysqlSmallint,
  text as mysqlText,
  time as mysqlTime,
  timestamp as mysqlTimestamp,
  tinyint,
  tinytext,
  varbinary,
  varchar as mysqlVarchar,
  year,
} from 'drizzle-orm/mysql-core';
import {
  blob,
  integer as sqliteInteger,
  numeric as sqliteNumeric,
  real as sqliteReal,
  sqliteTable,
  text as sqliteText,
} from 'drizzle-orm/sqlite-core';
import {
  bigint as ssBigint,
  binary as ssBinary,
  boolean as ssBoolean,
  char as ssChar,
  date as ssDate,
  datetime as ssDatetime,
  decimal as ssDecimal,
  double as ssDouble,
  float as ssFloat,
  int as ssInt,
  json as ssJson,
  mediumint as ssMediumint,
  real as ssReal,
  serial as ssSerial,
  singlestoreEnum,
  singlestoreTable,
  smallint as ssSmallint,
  text as ssText,
  time as ssTime,
  timestamp as ssTimestamp,
  tinyint as ssTinyint,
  varbinary as ssVarbinary,
  varchar as ssVarchar,
  vector as ssVector,
  year as ssYear,
} from 'drizzle-orm/singlestore-core';
import { describe, expect, test } from 'vitest';
import { i18n } from '../src/i18n';
import { DrizzleSchema, drizzleEnum, drizzleInput, drizzleOutput } from '../src/schema';

const mood = pgEnum('mood', ['sad', 'ok', 'happy']);
const moodObj = pgEnum('mood_obj_types', { Sad: 'sad', Ok: 'ok' });
const custom = customType({ dataType: () => 'text' });

const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  nick: text('nick'),
  age: integer('age').notNull().default(0),
  email: varchar('email', { length: 8 }).notNull(),
  code: char('code', { length: 2 }).notNull(),
  uid: uuid('uid').notNull(),
  active: boolean('active').notNull(),
  score: real('score').notNull(),
  amount: numeric('amount').notNull(),
  big: bigint('big', { mode: 'bigint' }).notNull(),
  created: timestamp('created', { mode: 'date' }).notNull().defaultNow(),
  createdStr: timestamp('created_str', { mode: 'string' }),
  meta: json('meta'),
  tags: text('tags').array(),
  codes: text('codes').array(2),
  mood: mood('mood'),
  extra: custom('extra'),
  always: integer('always').generatedAlwaysAs(sql`1`),
  ident: integer('ident').generatedAlwaysAsIdentity(),
});

const adults = pgView('adults').as((qb) =>
  qb.select({ id: users.id, name: users.name }).from(users),
);

const pgTypes = pgTable('pg_types', {
  small: smallint('small').notNull(),
  smallSerial: smallserial('small_serial'),
  big53: bigint('big53', { mode: 'number' }).notNull(),
  bigSerial53: bigserial('big_serial53', { mode: 'number' }),
  bigSerial64: bigserial('big_serial64', { mode: 'bigint' }),
  dbl: doublePrecision('dbl').notNull(),
  qty: numeric('qty', { mode: 'number' }).notNull(),
  numBig: numeric('num_big', { mode: 'bigint' }).notNull(),
  day: date('day').notNull(),
  dayObj: date('day_obj', { mode: 'date' }).notNull(),
  clock: time('clock').notNull(),
  span: interval('span').notNull(),
  ip: inet('ip').notNull(),
  net: cidr('net').notNull(),
  mac: macaddr('mac').notNull(),
  mac8: macaddr8('mac8').notNull(),
  vc: varchar('vc').notNull(),
  vcEnum: varchar('vc_enum', { enum: ['x', 'y'] }).notNull(),
  txtEnum: text('txt_enum', { enum: ['p', 'q'] }).notNull(),
  meta: json('meta').notNull(),
  metaBin: jsonb('meta_bin').notNull(),
  metas: json('metas').array().notNull(),
  mood: moodObj('mood').notNull(),
  moods: moodObj('moods').array().notNull(),
  bits: bit('bits', { dimensions: 3 }).notNull(),
  sparse: sparsevec('sparse', { dimensions: 3 }).notNull(),
});

const mysqlTypes = mysqlTable('mysql_types', {
  tiny: tinyint('tiny').notNull(),
  small: mysqlSmallint('small').notNull(),
  medium: mediumint('medium').notNull(),
  serial: mysqlSerial('serial'),
  big53: mysqlBigint('big53', { mode: 'number' }).notNull(),
  big64: mysqlBigint('big64', { mode: 'bigint' }).notNull(),
  flo: float('flo').notNull(),
  dbl: double('dbl').notNull(),
  real: mysqlReal('real').notNull(),
  deci: decimal('deci').notNull(),
  deciNum: decimal('deci_num', { mode: 'number' }).notNull(),
  deciBig: decimal('deci_big', { mode: 'bigint' }).notNull(),
  ch: mysqlChar('ch', { length: 2 }).notNull(),
  txt: mysqlText('txt').notNull(),
  txtEnum: mysqlText('txt_enum', { enum: ['p', 'q'] }).notNull(),
  roleVc: mysqlVarchar('role_vc', { enum: ['a', 'b'], length: 1 }).notNull(),
  bin: binary('bin', { length: 2 }).notNull(),
  vbin: varbinary('vbin', { length: 4 }).notNull(),
  meta: mysqlJson('meta').notNull(),
  day: mysqlDate('day').notNull(),
  dayStr: mysqlDate('day_str', { mode: 'string' }).notNull(),
  dt: datetime('dt').notNull(),
  dtStr: datetime('dt_str', { mode: 'string' }).notNull(),
  ts: mysqlTimestamp('ts').notNull(),
  tsStr: mysqlTimestamp('ts_str', { mode: 'string' }).notNull(),
  tm: mysqlTime('tm').notNull(),
  yr: year('yr').notNull(),
  active: mysqlBoolean('active').notNull(),
  role: mysqlEnum('role', { A: 'a', B: 'b' }).notNull(),
});

const sqliteTypes = sqliteTable('sqlite_types', {
  n: sqliteInteger('n').notNull(),
  r: sqliteReal('r').notNull(),
  name: sqliteText('name').notNull(),
  role: sqliteText('role', { enum: ['x', 'y'] }).notNull(),
  metaText: sqliteText('meta_text', { mode: 'json' }).notNull(),
  active: sqliteInteger('active', { mode: 'boolean' }).notNull(),
  num: sqliteNumeric('num').notNull(),
  numNum: sqliteNumeric('num_num', { mode: 'number' }).notNull(),
  numBig: sqliteNumeric('num_big', { mode: 'bigint' }).notNull(),
  blobDefault: blob('blob_default').notNull(),
  blobJson: blob('blob_json', { mode: 'json' }).notNull(),
  blobBuf: blob('blob_buf', { mode: 'buffer' }).notNull(),
  blobBig: blob('blob_big', { mode: 'bigint' }).notNull(),
  ts: sqliteInteger('ts', { mode: 'timestamp' }).notNull(),
  tsMs: sqliteInteger('ts_ms', { mode: 'timestamp_ms' }).notNull(),
});

const ssTypes = singlestoreTable('ss_types', {
  tiny: ssTinyint('tiny').notNull(),
  small: ssSmallint('small').notNull(),
  medium: ssMediumint('medium').notNull(),
  serial: ssSerial('serial'),
  n: ssInt('n').notNull(),
  big53: ssBigint('big53', { mode: 'number' }).notNull(),
  big64: ssBigint('big64', { mode: 'bigint' }).notNull(),
  flo: ssFloat('flo').notNull(),
  dbl: ssDouble('dbl').notNull(),
  real: ssReal('real').notNull(),
  yr: ssYear('yr').notNull(),
  deci: ssDecimal('deci').notNull(),
  deciNum: ssDecimal('deci_num', { mode: 'number' }).notNull(),
  deciBig: ssDecimal('deci_big', { mode: 'bigint' }).notNull(),
  ch: ssChar('ch', { length: 2 }).notNull(),
  vc: ssVarchar('vc', { length: 4 }).notNull(),
  txt: ssText('txt').notNull(),
  bin: ssBinary('bin', { length: 2 }).notNull(),
  vbin: ssVarbinary('vbin', { length: 4 }).notNull(),
  meta: ssJson('meta').notNull(),
  day: ssDate('day').notNull(),
  dayStr: ssDate('day_str', { mode: 'string' }).notNull(),
  dt: ssDatetime('dt').notNull(),
  dtStr: ssDatetime('dt_str', { mode: 'string' }).notNull(),
  ts: ssTimestamp('ts').notNull(),
  tsStr: ssTimestamp('ts_str', { mode: 'string' }).notNull(),
  tm: ssTime('tm').notNull(),
  active: ssBoolean('active').notNull(),
  vec: ssVector('vec', { dimensions: 2 }).notNull(),
  role: singlestoreEnum('role', ['a', 'b']).notNull(),
});

const pgTypesRow = {
  small: 1,
  big53: 2,
  dbl: 1.5,
  qty: 3.5,
  numBig: 4n,
  day: '2020-01-02',
  dayObj: new Date('2020-01-02T00:00:00.000Z'),
  clock: '12:00:00',
  span: '1 day',
  ip: '127.0.0.1',
  net: '127.0.0.0/24',
  mac: '08:00:2b:01:02:03',
  mac8: '08:00:2b:01:02:03:04:05',
  vc: 'abc',
  vcEnum: 'x',
  txtEnum: 'p',
  meta: { a: 1 },
  metaBin: ['a'],
  metas: [{ a: 1 }],
  mood: 'ok',
  moods: ['sad'],
  bits: '101',
  sparse: '{1:1,3:2}/3',
};

const mysqlTypesRow = {
  tiny: 1,
  small: 2,
  medium: 3,
  big53: 4,
  big64: 5n,
  flo: 1.5,
  dbl: 2.5,
  real: 3.5,
  deci: '1',
  deciNum: 1,
  deciBig: 12n,
  ch: 'ab',
  txt: 'txt',
  txtEnum: 'p',
  roleVc: 'a',
  bin: 'ab',
  vbin: 'abcd',
  meta: { a: 1 },
  day: new Date('2020-01-02T00:00:00.000Z'),
  dayStr: '2020-01-02',
  dt: new Date('2020-01-02T00:00:00.000Z'),
  dtStr: '2020-01-02 00:00:00',
  ts: new Date('2020-01-02T00:00:00.000Z'),
  tsStr: '2020-01-02 00:00:00',
  tm: '12:00:00',
  yr: 2020,
  active: true,
  role: 'a',
};

const sqliteTypesRow = {
  n: 1,
  r: 1.5,
  name: 'n',
  role: 'x',
  metaText: { a: 1 },
  active: true,
  num: '1.20',
  numNum: 1.2,
  numBig: 12n,
  blobDefault: Buffer.from('a'),
  blobJson: { a: 1 },
  blobBuf: Buffer.from('b'),
  blobBig: 3n,
  ts: new Date('2020-01-02T00:00:00.000Z'),
  tsMs: new Date('2020-01-02T00:00:00.000Z'),
};

const ssTypesRow = {
  tiny: 1,
  small: 2,
  medium: 3,
  n: 4,
  big53: 5,
  big64: 6n,
  flo: 1.5,
  dbl: 2.5,
  real: 3.5,
  yr: 2020,
  deci: '1',
  deciNum: 1,
  deciBig: 12n,
  ch: 'ab',
  vc: 'abcd',
  txt: 'txt',
  bin: 'ab',
  vbin: 'abcd',
  meta: { a: 1 },
  day: new Date('2020-01-02T00:00:00.000Z'),
  dayStr: '2020-01-02',
  dt: new Date('2020-01-02T00:00:00.000Z'),
  dtStr: '2020-01-02 00:00:00',
  ts: new Date('2020-01-02T00:00:00.000Z'),
  tsStr: '2020-01-02 00:00:00',
  tm: '12:00:00',
  active: true,
  vec: [1, 2],
  role: 'a',
};

describe('drizzleInput / drizzleOutput', () => {
  test('写入行：默认值与可空 optional，generated always 省略', async () => {
    const input = drizzleInput(users);
    await expect(
      validate(
        {
          name: 'ada',
          email: 'ada@ex.c',
          code: 'ab',
          uid: '550e8400-e29b-41d4-a716-446655440000',
          active: true,
          score: 1.5,
          amount: '1.20',
          big: 1n,
        },
        input,
      ),
    ).resolves.toMatchObject({ name: 'ada' });

    await expect(validate({ name: 'ada' }, input)).rejects.toThrow();
    await expect(
      validate(
        {
          name: 'ada',
          email: 'too-long-email',
          code: 'ab',
          uid: '550e8400-e29b-41d4-a716-446655440000',
          active: true,
          score: 1.5,
          amount: '1.20',
          big: 1n,
        },
        input,
      ),
    ).rejects.toThrow();
  });

  test('读出行：可空列为 null，缺列失败', async () => {
    const output = drizzleOutput(users);
    const row = {
      id: 1,
      name: 'ada',
      nick: null,
      age: 1,
      email: 'ada@ex.c',
      code: 'ab',
      uid: '550e8400-e29b-41d4-a716-446655440000',
      active: true,
      score: 1.5,
      amount: '1.20',
      big: 1n,
      created: new Date('2020-01-01T00:00:00.000Z'),
      createdStr: null,
      meta: null,
      tags: null,
      codes: null,
      mood: null,
      extra: null,
      always: null,
      ident: 1,
    };
    await expect(validate(row, output)).resolves.toMatchObject({ id: 1, nick: null });
    await expect(
      validate({ ...row, createdStr: '2020-02-31 00:00:00' }, output),
    ).rejects.toThrow();
    await expect(validate({ id: 1 }, output)).rejects.toThrow();
  });

  test('可空列的 refine 遇到 null 直接通过', async () => {
    const ranged = pgTable('nullable_refine_ranged', {
      day: date('day'),
      amount: numeric('amount', { precision: 5, scale: 2 }),
      qty: numeric('qty', { precision: 5, scale: 2, mode: 'number' }),
      createdStr: timestamp('created_str', { mode: 'string' }),
    });
    const rangedNull = {
      day: null,
      amount: null,
      qty: null,
      createdStr: null,
    };
    await expect(validate(rangedNull, drizzleInput(ranged))).resolves.toEqual(rangedNull);
    await expect(validate(rangedNull, drizzleOutput(ranged))).resolves.toEqual(
      rangedNull,
    );
    await expect(
      validate(
        { ...rangedNull, createdStr: '2020-02-31 00:00:00' },
        drizzleOutput(ranged),
      ),
    ).rejects.toThrow();
    await expect(
      validate({ ...rangedNull, qty: 1234.56 }, drizzleOutput(ranged)),
    ).rejects.toThrow();

    const mysqlNullable = mysqlTable('nullable_refine_mysql', {
      yr: year('yr'),
      tiny: tinytext('tiny'),
      day: mysqlDate('day', { mode: 'string' }),
    });
    const mysqlNull = { yr: null, tiny: null, day: null };
    await expect(validate(mysqlNull, drizzleInput(mysqlNullable))).resolves.toEqual(
      mysqlNull,
    );
    await expect(validate(mysqlNull, drizzleOutput(mysqlNullable))).resolves.toEqual(
      mysqlNull,
    );
    await expect(
      validate({ ...mysqlNull, yr: 1900 }, drizzleOutput(mysqlNullable)),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlNull, tiny: 'x'.repeat(256) }, drizzleOutput(mysqlNullable)),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlNull, day: '0999-12-31' }, drizzleOutput(mysqlNullable)),
    ).rejects.toThrow();
  });

  test('uuid / enum / array / json / date 形态', async () => {
    const input = drizzleInput(users);
    const base = {
      name: 'ada',
      email: 'ada@ex.c',
      code: 'ab',
      uid: 'not-uuid',
      active: true,
      score: 1,
      amount: '1',
      big: 1n,
    };
    await expect(validate(base, input)).rejects.toThrow();
    await expect(
      validate(
        {
          ...base,
          uid: '550e8400-e29b-41d4-a716-446655440000',
          mood: 'angry',
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ...base,
          uid: '550e8400-e29b-41d4-a716-446655440000',
          tags: ['a', 1],
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ...base,
          uid: '550e8400-e29b-41d4-a716-446655440000',
          mood: 'ok',
          tags: ['a'],
          meta: { a: 1 },
          created: new Date(),
        },
        input,
      ),
    ).resolves.toMatchObject({ mood: 'ok' });
    await expect(
      validate(
        {
          ...base,
          uid: '550e8400-e29b-41d4-a716-446655440000',
          meta: ['a'],
          nick: null,
        },
        input,
      ),
    ).resolves.toMatchObject({ meta: ['a'], nick: null });
    await expect(
      validate(
        {
          ...base,
          uid: '550e8400-e29b-41d4-a716-446655440000',
          meta: 'plain',
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ...base,
          uid: '550e8400-e29b-41d4-a716-446655440000',
          meta: '{"a":1}',
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ...base,
          uid: '550e8400-e29b-41d4-a716-446655440000',
          tags: 'a,b',
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ...base,
          uid: '550e8400-e29b-41d4-a716-446655440000',
          meta: 1,
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          ...base,
          uid: '550e8400-e29b-41d4-a716-446655440000',
          meta: '',
        },
        input,
      ),
    ).rejects.toThrow();
  });

  test('PG uuid 走 rule.uuid()：接受 RFC 外形，拒绝非 RFC 取值与其它写法', async () => {
    const ids = pgTable('ids', {
      id: serial('id').primaryKey(),
      uid: uuid('uid').notNull(),
      alt: uuid('alt'),
      generated: uuid('generated').defaultRandom(),
      uids: uuid('uids').array().notNull(),
    });
    const input = drizzleInput(ids);
    const output = drizzleOutput(ids);
    const v4 = '550e8400-e29b-41d4-a716-446655440000';
    const accepted = [
      v4,
      '550E8400-E29B-41D4-A716-446655440000',
      '550e8400-e29b-01d4-a716-446655440000',
      '550e8400-e29b-91d4-a716-446655440000',
    ];
    const rejected = [
      'not-uuid',
      '',
      '00000000-0000-0000-0000-000000000000',
      'ffffffff-ffff-ffff-ffff-ffffffffffff',
      '550e8400-e29b-41d4-c716-446655440000',
      '550e8400e29b41d4a716446655440000',
      '{550e8400-e29b-41d4-a716-446655440000}',
      '550e-8400-e29b-41d4-a716-4466-5544-0000',
      '550e8400-e29b-41d4-a716-44665544000',
      '550e8400-e29b-41d4-a716-4466554400000',
      '550e8400-e29b-41d4-a716-44665544000g',
    ];

    for (const uid of accepted) {
      await expect(validate({ uid, uids: [uid] }, input)).resolves.toMatchObject({
        uid,
        uids: [uid],
      });
      await expect(
        validate({ id: 1, uid, alt: null, generated: uid, uids: [uid] }, output),
      ).resolves.toMatchObject({ uid });
    }

    for (const uid of rejected) {
      await expect(validate({ uid, uids: [v4] }, input)).rejects.toThrow();
      await expect(
        validate({ id: 1, uid, alt: null, generated: v4, uids: [v4] }, output),
      ).rejects.toThrow();
    }

    await expect(validate({ uid: v4, alt: null, uids: [v4] }, input)).resolves.toEqual({
      uid: v4,
      alt: null,
      uids: [v4],
    });
    await expect(validate({ uid: 1, uids: [v4] }, input)).rejects.toThrow();
    await expect(validate({ uid: v4, uids: ['not-uuid'] }, input)).rejects.toThrow();
    await expect(validate({ uid: v4, uids: v4 }, input)).rejects.toThrow();
  });

  test('视图只能 output', async () => {
    await expect(
      validate({ id: 1, name: 'ada' }, drizzleOutput(adults)),
    ).resolves.toEqual({ id: 1, name: 'ada' });
    expect(() => drizzleInput(adults as never)).toThrow(i18n.t('invalid_table'));
    expect(() => drizzleInput(null as never)).toThrow(i18n.t('invalid_table'));
    expect(() => drizzleOutput({} as never)).toThrow(i18n.t('invalid_output_entity'));
    expect(() => drizzleOutput(null as never)).toThrow(i18n.t('invalid_output_entity'));
  });

  test('视图里的非列字段走 any', async () => {
    const labeled = pgView('labeled').as((qb) =>
      qb
        .select({
          id: users.id,
          label: sql<string>`'x'`.as('label'),
        })
        .from(users),
    );
    await expect(
      validate({ id: 1, label: 'x' }, drizzleOutput(labeled)),
    ).resolves.toEqual({ id: 1, label: 'x' });
  });

  test('数组定长与 byDefault identity 可选', async () => {
    const items = pgTable('items', {
      id: integer('id').generatedByDefaultAsIdentity().primaryKey(),
      codes: text('codes').array(2).notNull(),
    });
    await expect(
      validate({ codes: ['a', 'b'] }, drizzleInput(items)),
    ).resolves.toMatchObject({ codes: ['a', 'b'] });
    await expect(validate({ codes: ['a'] }, drizzleInput(items))).rejects.toThrow();
    await expect(
      validate({ id: 1, codes: ['a', 'b'] }, drizzleInput(items)),
    ).resolves.toMatchObject({ id: 1 });
  });

  test('mysql / sqlite 代表列', async () => {
    const members = mysqlTable('members', {
      id: int('id').autoincrement().primaryKey(),
      name: mysqlVarchar('name', { length: 4 }).notNull(),
      role: mysqlEnum('role', ['a', 'b']).notNull(),
    });
    await expect(
      validate({ name: 'abcd', role: 'a' }, drizzleInput(members)),
    ).resolves.toMatchObject({ name: 'abcd' });
    await expect(
      validate({ name: 'abcde', role: 'a' }, drizzleInput(members)),
    ).rejects.toThrow();
    await expect(
      validate({ name: 'abcd', role: 'z' }, drizzleInput(members)),
    ).rejects.toThrow();

    const memberObjs = mysqlTable('member_objs', {
      role: mysqlEnum('role', { A: 'a', B: 'b' }).notNull(),
      amount: decimal('amount').notNull(),
    });
    await expect(
      validate({ role: 'a', amount: '1' }, drizzleInput(memberObjs)),
    ).resolves.toMatchObject({ role: 'a' });
    await expect(
      validate({ role: 'z', amount: '1' }, drizzleInput(memberObjs)),
    ).rejects.toThrow();

    const notes = sqliteTable('notes', {
      id: sqliteInteger('id').primaryKey({ autoIncrement: true }),
      name: sqliteText('name').notNull(),
      active: sqliteInteger('active', { mode: 'boolean' }).notNull(),
      ts: sqliteInteger('ts', { mode: 'timestamp' }).notNull(),
      buf: blob('buf', { mode: 'buffer' }),
      meta: sqliteText('meta', { mode: 'json' }),
      role: sqliteText('role', { enum: ['a', 'b'] }),
      flag: sqliteText('flag').$type<'on' | 'off'>(),
    });
    await expect(
      validate(
        {
          name: 'n',
          active: true,
          ts: new Date(),
          buf: Buffer.from('a'),
          meta: { x: 1 },
          role: 'a',
          flag: 'on',
        },
        drizzleInput(notes),
      ),
    ).resolves.toMatchObject({ name: 'n' });
    await expect(
      validate(
        {
          name: 'n',
          active: true,
          ts: new Date(),
          role: 'z',
        },
        drizzleInput(notes),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          name: 'n',
          active: true,
          ts: new Date(),
          meta: 'plain',
        },
        drizzleInput(notes),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          name: '',
          active: true,
          ts: new Date(),
        },
        drizzleInput(notes),
      ),
    ).rejects.toThrow();
  });

  test('空字符串、默认空串、char 长度与 numeric 形态', async () => {
    const rows = pgTable('rows', {
      name: text('name').notNull(),
      nick: text('nick').notNull().default(''),
      code: char('code', { length: 2 }).notNull(),
      amount: numeric('amount').notNull(),
      qty: numeric('qty', { mode: 'number' }).notNull(),
      big: numeric('big', { mode: 'bigint' }).notNull(),
      meta: jsonb('meta').notNull(),
      created: timestamp('created', { mode: 'string' }).notNull(),
    });
    const input = drizzleInput(rows);
    await expect(
      validate(
        {
          name: 'ada',
          nick: '',
          code: 'ab',
          amount: '1.20',
          qty: 1.5,
          big: 1n,
          meta: { a: 1 },
          created: '2020-01-01 00:00:00',
        },
        input,
      ),
    ).resolves.toMatchObject({ name: 'ada', nick: '' });
    await expect(
      validate(
        {
          name: '',
          nick: '',
          code: 'ab',
          amount: '1.20',
          qty: 1.5,
          big: 1n,
          meta: { a: 1 },
          created: '2020-01-01 00:00:00',
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          name: 'ada',
          code: 'a',
          amount: '1.20',
          qty: 1.5,
          big: 1n,
          meta: { a: 1 },
          created: '2020-01-01 00:00:00',
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          name: 'ada',
          code: 'ab',
          amount: 'abc',
          qty: 1.5,
          big: 1n,
          meta: { a: 1 },
          created: '2020-01-01 00:00:00',
        },
        input,
      ),
    ).rejects.toThrow();
    await expect(validate({ name: '' }, drizzleOutput(rows))).rejects.toThrow();
    await expect(
      validate(
        {
          name: 'ada',
          nick: 'n',
          code: 'ab',
          amount: '-0.5',
          qty: 1.5,
          big: 1n,
          meta: ['a'],
          created: '2020-01-01 00:00:00',
        },
        drizzleOutput(rows),
      ),
    ).resolves.toMatchObject({ name: 'ada', nick: 'n', amount: '-0.5' });
    await expect(
      validate(
        {
          name: '',
          nick: 'n',
          code: 'ab',
          amount: '-0.5',
          qty: 1.5,
          big: 1n,
          meta: { a: 1 },
          created: '2020-01-01 00:00:00',
        },
        drizzleOutput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          name: 'ada',
          nick: '',
          code: 'ab',
          amount: '-0.5',
          qty: 1.5,
          big: 1n,
          meta: { a: 1 },
          created: '2020-01-01 00:00:00',
        },
        drizzleOutput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          name: 'ada',
          nick: 'n',
          code: 'ab',
          amount: '-0.5',
          qty: 1.5,
          big: 1n,
          meta: 'plain',
          created: '2020-01-01 00:00:00',
        },
        drizzleOutput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        {
          name: 'ada',
          nick: 'n',
          code: 'ab',
          amount: 'NaN',
          qty: 1.5,
          big: 1n,
          meta: { a: 1 },
          created: '2020-01-01 00:00:00',
        },
        drizzleOutput(rows),
      ),
    ).resolves.toMatchObject({ amount: 'NaN' });
  });

  test('空串默认值仅 input 放行，函数默认与 SQL 默认不放行', async () => {
    const rows = pgTable('empty_defaults', {
      nick: text('nick').notNull().default(''),
      titled: text('titled').notNull().default('abc'),
      fromFn: text('from_fn')
        .notNull()
        .$defaultFn(() => ''),
      fromSql: text('from_sql')
        .notNull()
        .default(sql`''`),
    });
    const input = drizzleInput(rows);
    await expect(validate({ nick: '' }, input)).resolves.toMatchObject({ nick: '' });
    await expect(validate({ titled: '' }, input)).resolves.toEqual({});
    await expect(validate({ fromFn: '' }, input)).resolves.toEqual({});
    await expect(validate({ fromSql: '' }, input)).resolves.toEqual({});
    await expect(validate({ nick: 'n', titled: '' }, input)).resolves.toEqual({
      nick: 'n',
    });
    await expect(
      validate(
        { nick: '', titled: 'abc', fromFn: 'x', fromSql: 'y' },
        drizzleOutput(rows),
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        { nick: 'n', titled: 'abc', fromFn: 'x', fromSql: 'y' },
        drizzleOutput(rows),
      ),
    ).resolves.toMatchObject({ nick: 'n' });
  });

  test('point / line / geometry / vector 与对象枚举', async () => {
    const moodObj = pgEnum('mood_obj', { Sad: 'sad', Ok: 'ok' });
    const shapes = pgTable('shapes', {
      pt: point('pt').notNull(),
      ptxy: point('ptxy', { mode: 'xy' }).notNull(),
      ln: line('ln').notNull(),
      lnabc: line('lnabc', { mode: 'abc' }).notNull(),
      geo: geometry('geo', { type: 'point' }).notNull(),
      geoxy: geometry('geoxy', { type: 'point', mode: 'xy' }).notNull(),
      vec: vector('vec', { dimensions: 3 }).notNull(),
      half: halfvec('half', { dimensions: 2 }).notNull(),
      moods: moodObj('moods').array().notNull(),
      mood: moodObj('mood').notNull(),
      tags: text('tags').array().notNull(),
    });
    const input = drizzleInput(shapes);
    const base = {
      pt: [1, 2],
      ptxy: { x: 1, y: 2 },
      ln: [1, 2, 3],
      lnabc: { a: 1, b: 2, c: 3 },
      geo: [1, 2],
      geoxy: { x: 3, y: 4 },
      vec: [1, 2, 3],
      half: [0.5, 1.5],
      moods: ['sad'],
      mood: 'ok',
      tags: ['a'],
    };
    await expect(validate(base, input)).resolves.toMatchObject({ mood: 'ok' });
    await expect(validate({ ...base, pt: [1] }, input)).rejects.toThrow();
    await expect(validate({ ...base, pt: ['x', 'y'] }, input)).rejects.toThrow();
    await expect(validate({ ...base, ln: [1, 2] }, input)).rejects.toThrow();
    await expect(validate({ ...base, ptxy: 'nope' }, input)).rejects.toThrow();
    await expect(validate({ ...base, geo: ['x', 'y'] }, input)).rejects.toThrow();
    await expect(validate({ ...base, vec: [1] }, input)).rejects.toThrow();
    await expect(validate({ ...base, half: [1, 2, 3] }, input)).rejects.toThrow();
    await expect(validate({ ...base, moods: ['nope'] }, input)).rejects.toThrow();
    await expect(validate({ ...base, mood: 'nope' }, input)).rejects.toThrow();
    await expect(validate({ ...base, lnabc: { a: 1, b: 2 } }, input)).rejects.toThrow();
    await expect(validate({ ...base, tags: 'a,b' }, input)).rejects.toThrow();
    await expect(validate({ ...base, vec: '1,2,3' }, input)).rejects.toThrow();
    await expect(validate({ ...base, ptxy: '{"x":1,"y":2}' }, input)).rejects.toThrow();
    await expect(
      validate({ ...base, lnabc: '{"a":1,"b":2,"c":3}' }, input),
    ).rejects.toThrow();
  });

  test('视图可空列允许 null', async () => {
    const nicks = pgView('nicks').as((qb) => qb.select({ nick: users.nick }).from(users));
    await expect(validate({ nick: null }, drizzleOutput(nicks))).resolves.toEqual({
      nick: null,
    });
  });

  test('空表得到空 schema', async () => {
    const empty = pgTable('empty', {});
    await expect(validate({}, drizzleInput(empty))).resolves.toEqual({});
    await expect(validate({}, drizzleOutput(empty))).resolves.toEqual({});
  });

  test('pg 列类型变体', async () => {
    const input = drizzleInput(pgTypes);
    await expect(validate(pgTypesRow, input)).resolves.toMatchObject({
      small: 1,
      qty: 3.5,
      mood: 'ok',
    });
    await expect(
      validate({ ...pgTypesRow, smallSerial: 1, bigSerial53: 2, bigSerial64: 3n }, input),
    ).resolves.toMatchObject({ smallSerial: 1, bigSerial64: 3n });
    await expect(validate({ ...pgTypesRow, small: 1.5 }, input)).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, qty: 'abc' }, input)).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, numBig: 'abc' }, input)).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, day: 123 }, input)).rejects.toThrow();
    await expect(
      validate({ ...pgTypesRow, dayObj: 'not-a-date' }, input),
    ).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, meta: 'plain' }, input)).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, metaBin: 1 }, input)).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, metas: ['a'] }, input)).rejects.toThrow();
    await expect(
      validate({ ...pgTypesRow, metas: [{ a: 1 }] }, input),
    ).resolves.toMatchObject({ metas: [{ a: 1 }] });
    await expect(validate({ ...pgTypesRow, mood: 'nope' }, input)).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, moods: ['nope'] }, input)).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, vcEnum: 'z' }, input)).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, txtEnum: 'z' }, input)).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, bits: true }, input)).rejects.toThrow();
    await expect(validate({ ...pgTypesRow, sparse: [1, 2] }, input)).rejects.toThrow();

    const output = drizzleOutput(pgTypes);
    await expect(
      validate(
        { ...pgTypesRow, smallSerial: 1, bigSerial53: 2, bigSerial64: 3n },
        output,
      ),
    ).resolves.toMatchObject({ small: 1, bigSerial64: 3n });
    await expect(validate(pgTypesRow, output)).rejects.toThrow();
  });

  test('mysql 列类型变体', async () => {
    const input = drizzleInput(mysqlTypes);
    await expect(validate(mysqlTypesRow, input)).resolves.toMatchObject({
      tiny: 1,
      deci: '1',
      role: 'a',
    });
    await expect(validate({ ...mysqlTypesRow, serial: 9 }, input)).resolves.toMatchObject(
      {
        serial: 9,
      },
    );
    await expect(validate({ ...mysqlTypesRow, tiny: 1.5 }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, deci: 1.2 }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, deci: '0.5' }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, deci: 'NaN' }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, deciNum: 0.5 }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, deciNum: 'abc' }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, deciBig: 'abc' }, input)).rejects.toThrow();
    await expect(
      validate({ ...mysqlTypesRow, deciBig: 9999999999n }, input),
    ).resolves.toMatchObject({ deciBig: 9999999999n });
    await expect(
      validate({ ...mysqlTypesRow, deciBig: 10000000000n }, input),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTypesRow, deciBig: -9999999999n }, input),
    ).resolves.toMatchObject({ deciBig: -9999999999n });
    await expect(
      validate({ ...mysqlTypesRow, day: 'not-a-date' }, input),
    ).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, dayStr: 123 }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, ch: 'a' }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, bin: 'abc' }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, meta: 'plain' }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, role: 'z' }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, txtEnum: 'z' }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, roleVc: 'z' }, input)).rejects.toThrow();
    await expect(validate({ ...mysqlTypesRow, yr: 2020.5 }, input)).rejects.toThrow();

    const output = drizzleOutput(mysqlTypes);
    await expect(
      validate({ ...mysqlTypesRow, serial: 9 }, output),
    ).resolves.toMatchObject({ serial: 9 });
    await expect(validate(mysqlTypesRow, output)).rejects.toThrow();
  });

  test('sqlite 列类型变体', async () => {
    const input = drizzleInput(sqliteTypes);
    await expect(validate(sqliteTypesRow, input)).resolves.toMatchObject({
      n: 1,
      num: '1.20',
      blobBig: 3n,
    });
    await expect(validate({ ...sqliteTypesRow, n: 1.5 }, input)).rejects.toThrow();
    await expect(validate({ ...sqliteTypesRow, num: 1.2 }, input)).rejects.toThrow();
    await expect(validate({ ...sqliteTypesRow, num: 'NaN' }, input)).rejects.toThrow();
    await expect(validate({ ...sqliteTypesRow, numNum: 'abc' }, input)).rejects.toThrow();
    await expect(validate({ ...sqliteTypesRow, numBig: 'abc' }, input)).rejects.toThrow();
    await expect(
      validate({ ...sqliteTypesRow, blobDefault: 'a' }, input),
    ).rejects.toThrow();
    await expect(
      validate({ ...sqliteTypesRow, blobDefault: { a: 1 } }, input),
    ).rejects.toThrow();
    await expect(
      validate({ ...sqliteTypesRow, blobDefault: Buffer.from('a') }, input),
    ).resolves.toMatchObject({ blobDefault: Buffer.from('a') });
    await expect(
      validate({ ...sqliteTypesRow, blobJson: 'plain' }, input),
    ).rejects.toThrow();
    await expect(
      validate({ ...sqliteTypesRow, blobJson: { a: 1 } }, input),
    ).resolves.toMatchObject({ blobJson: { a: 1 } });
    await expect(
      validate({ ...sqliteTypesRow, blobBig: 'abc' }, input),
    ).rejects.toThrow();
    await expect(
      validate({ ...sqliteTypesRow, ts: 'not-a-date' }, input),
    ).rejects.toThrow();
    await expect(validate({ ...sqliteTypesRow, role: 'z' }, input)).rejects.toThrow();
    await expect(
      validate({ ...sqliteTypesRow, metaText: 'plain' }, input),
    ).rejects.toThrow();
    await expect(
      validate(sqliteTypesRow, drizzleOutput(sqliteTypes)),
    ).resolves.toMatchObject({ name: 'n' });
  });

  test('singlestore 列类型变体', async () => {
    const input = drizzleInput(ssTypes);
    await expect(validate(ssTypesRow, input)).resolves.toMatchObject({
      tiny: 1,
      vec: [1, 2],
      role: 'a',
    });
    await expect(validate({ ...ssTypesRow, serial: 9 }, input)).resolves.toMatchObject({
      serial: 9,
    });
    await expect(validate({ ...ssTypesRow, tiny: 1.5 }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, deci: 1.2 }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, deci: '0.5' }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, deci: 'NaN' }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, deciNum: 0.5 }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, deciNum: 'abc' }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, deciBig: 'abc' }, input)).rejects.toThrow();
    await expect(
      validate({ ...ssTypesRow, deciBig: 10000000000n }, input),
    ).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, vec: [1] }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, vec: [1, 'x'] }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, role: 'z' }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, ch: 'a' }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, vc: 'abcde' }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, meta: 'plain' }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, vec: '1,2' }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, day: 'not-a-date' }, input)).rejects.toThrow();
    await expect(validate({ ...ssTypesRow, yr: 2020.5 }, input)).rejects.toThrow();

    const output = drizzleOutput(ssTypes);
    await expect(validate({ ...ssTypesRow, serial: 9 }, output)).resolves.toMatchObject({
      serial: 9,
    });
    await expect(validate(ssTypesRow, output)).rejects.toThrow();
  });

  test('整型范围、unsigned、格式与 numeric 精度', async () => {
    const ranged = pgTable('ranged', {
      small: smallint('small').notNull(),
      age: integer('age').notNull(),
      big53: bigint('big53', { mode: 'number' }).notNull(),
      big64: bigint('big64', { mode: 'bigint' }).notNull(),
      day: date('day').notNull(),
      clock: time('clock').notNull(),
      clockTz: time('clock_tz', { withTimezone: true }).notNull(),
      created: timestamp('created', { mode: 'string' }).notNull(),
      span: interval('span').notNull(),
      ip: inet('ip').notNull(),
      net: cidr('net').notNull(),
      mac: macaddr('mac').notNull(),
      mac8: macaddr8('mac8').notNull(),
      bits: bit('bits', { dimensions: 3 }).notNull(),
      sparse: sparsevec('sparse', { dimensions: 3 }).notNull(),
      code: char('code').notNull(),
      amount: numeric('amount', { precision: 5, scale: 2 }).notNull(),
      qty: numeric('qty', { precision: 5, scale: 2, mode: 'number' }).notNull(),
      bigAmt: numeric('big_amt', { precision: 5, mode: 'bigint' }).notNull(),
    });
    const input = drizzleInput(ranged);
    const base = {
      small: 1,
      age: 1,
      big53: 1,
      big64: 1n,
      day: '2020-01-02',
      clock: '12:00:00',
      clockTz: '12:00:00+08',
      created: '2020-01-02 00:00:00',
      span: '1 day',
      ip: '127.0.0.1',
      net: '127.0.0.0/24',
      mac: '08:00:2b:01:02:03',
      mac8: '08:00:2b:01:02:03:04:05',
      bits: '101',
      sparse: '{1:1,3:2}/3',
      code: 'a',
      amount: '123.45',
      qty: 1.2,
      bigAmt: 12n,
    };
    await expect(validate(base, input)).resolves.toMatchObject({ small: 1, code: 'a' });
    await expect(validate({ ...base, small: 32767 }, input)).resolves.toMatchObject({
      small: 32767,
    });
    await expect(validate({ ...base, small: 32768 }, input)).rejects.toThrow();
    await expect(validate({ ...base, small: -32769 }, input)).rejects.toThrow();
    await expect(validate({ ...base, age: 2147483648 }, input)).rejects.toThrow();
    await expect(
      validate({ ...base, big53: Number.MAX_SAFE_INTEGER + 1 }, input),
    ).rejects.toThrow();
    await expect(
      validate({ ...base, big64: 9223372036854775808n }, input),
    ).rejects.toThrow();
    await expect(validate({ ...base, day: '2020-02-31' }, input)).rejects.toThrow();
    await expect(validate({ ...base, day: 'not-a-date' }, input)).rejects.toThrow();
    await expect(validate({ ...base, clock: '99:99:99' }, input)).rejects.toThrow();
    await expect(validate({ ...base, clockTz: '12:00:00' }, input)).rejects.toThrow();
    await expect(validate({ ...base, created: 'nope' }, input)).rejects.toThrow();
    await expect(
      validate({ ...base, created: '2020-02-31 00:00:00' }, input),
    ).rejects.toThrow();
    await expect(validate({ ...base, span: 'infinity' }, input)).resolves.toMatchObject({
      span: 'infinity',
    });
    await expect(validate({ ...base, ip: '::1' }, input)).resolves.toMatchObject({
      ip: '::1',
    });
    await expect(validate({ ...base, clock: '24:00:00' }, input)).resolves.toMatchObject({
      clock: '24:00:00',
    });
    await expect(validate({ ...base, day: '0001-01-01' }, input)).resolves.toMatchObject({
      day: '0001-01-01',
    });
    await expect(validate({ ...base, day: '0099-12-31' }, input)).resolves.toMatchObject({
      day: '0099-12-31',
    });
    await expect(validate({ ...base, day: '0000-01-01' }, input)).rejects.toThrow();
    await expect(
      validate({ ...base, created: '0099-01-02 00:00:00' }, input),
    ).resolves.toMatchObject({ created: '0099-01-02 00:00:00' });
    await expect(
      validate({ ...base, created: '2020-01-02 00:00:00.1234567' }, input),
    ).rejects.toThrow();
    await expect(validate({ ...base, span: 'garbage' }, input)).rejects.toThrow();
    await expect(validate({ ...base, ip: 'not-ip' }, input)).rejects.toThrow();
    await expect(validate({ ...base, ip: '127.0.0.1/33' }, input)).rejects.toThrow();
    await expect(validate({ ...base, net: '127.0.0.1' }, input)).resolves.toMatchObject({
      net: '127.0.0.1',
    });
    await expect(validate({ ...base, net: '127.0.0.1/24' }, input)).rejects.toThrow();
    await expect(validate({ ...base, net: '::1' }, input)).resolves.toMatchObject({
      net: '::1',
    });
    await expect(validate({ ...base, net: '2001:db8::1/64' }, input)).rejects.toThrow();
    await expect(
      validate({ ...base, net: '2001:db8::/64' }, input),
    ).resolves.toMatchObject({ net: '2001:db8::/64' });
    await expect(
      validate({ ...base, net: '::ffff:127.0.0.0/120' }, input),
    ).resolves.toMatchObject({ net: '::ffff:127.0.0.0/120' });
    await expect(
      validate({ ...base, clockTz: '12:00:00+15:59' }, input),
    ).resolves.toMatchObject({ clockTz: '12:00:00+15:59' });
    await expect(
      validate({ ...base, clockTz: '12:00:00+16:00' }, input),
    ).rejects.toThrow();
    await expect(
      validate({ ...base, created: '2020-01-02 00:00:00+15:59' }, input),
    ).resolves.toMatchObject({ created: '2020-01-02 00:00:00+15:59' });
    await expect(
      validate({ ...base, created: '2020-01-02 00:00:00+16:00' }, input),
    ).rejects.toThrow();
    await expect(
      validate({ ...base, created: '2020-01-02 00:00:00+08:99' }, input),
    ).rejects.toThrow();
    await expect(
      validate({ ...base, mac: 'zz:00:2b:01:02:03' }, input),
    ).rejects.toThrow();
    await expect(validate({ ...base, bits: 'xyz' }, input)).rejects.toThrow();
    await expect(validate({ ...base, bits: '11111' }, input)).rejects.toThrow();
    await expect(validate({ ...base, sparse: 'nope' }, input)).rejects.toThrow();
    await expect(validate({ ...base, sparse: '{1:1}/2' }, input)).rejects.toThrow();
    await expect(validate({ ...base, sparse: '{4:1}/3' }, input)).rejects.toThrow();
    await expect(validate({ ...base, code: 'ab' }, input)).rejects.toThrow();
    await expect(validate({ ...base, amount: '1234.56' }, input)).rejects.toThrow();
    await expect(validate({ ...base, amount: '12.345' }, input)).rejects.toThrow();
    await expect(validate({ ...base, amount: '0.12' }, input)).resolves.toMatchObject({
      amount: '0.12',
    });
    await expect(validate({ ...base, amount: '0.123' }, input)).rejects.toThrow();
    await expect(validate({ ...base, qty: 0.12 }, input)).resolves.toMatchObject({
      qty: 0.12,
    });
    await expect(validate({ ...base, qty: 0.123 }, input)).rejects.toThrow();
    await expect(validate({ ...base, amount: 'NaN' }, input)).resolves.toMatchObject({
      amount: 'NaN',
    });
    await expect(validate({ ...base, bigAmt: 100000n }, input)).rejects.toThrow();
    await expect(validate({ ...base, bigAmt: 99999n }, input)).resolves.toMatchObject({
      bigAmt: 99999n,
    });
    await expect(validate({ ...base, bigAmt: -99999n }, input)).resolves.toMatchObject({
      bigAmt: -99999n,
    });
    await expect(validate({ ...base, qty: 12.34 }, input)).resolves.toMatchObject({
      qty: 12.34,
    });
    await expect(validate({ ...base, qty: 1234.56 }, input)).rejects.toThrow();
    await expect(validate({ ...base, qty: 12.345 }, input)).rejects.toThrow();

    const optionalRanged = pgTable('optional_ranged', {
      day: date('day'),
      amount: numeric('amount', { precision: 5, scale: 2 }),
      qty: numeric('qty', { precision: 5, scale: 2, mode: 'number' }),
    });
    const optionalInput = drizzleInput(optionalRanged);
    await expect(
      validate({ day: '2020-01-02', amount: '12.34', qty: 12.34 }, optionalInput),
    ).resolves.toMatchObject({ day: '2020-01-02', amount: '12.34', qty: 12.34 });
    await expect(
      validate({ day: '2020-02-31', amount: '12.34', qty: 12.34 }, optionalInput),
    ).rejects.toThrow();
    await expect(
      validate({ day: '2020-01-02', amount: '1234.56', qty: 12.34 }, optionalInput),
    ).rejects.toThrow();
    await expect(
      validate({ day: '2020-01-02', amount: '12.34', qty: 1234.56 }, optionalInput),
    ).rejects.toThrow();

    const mysqlRanged = mysqlTable('mysql_ranged', {
      tiny: tinyint('tiny', { unsigned: true }).notNull(),
      amount: decimal('amount', { precision: 5, scale: 2, unsigned: true }).notNull(),
      qty: decimal('qty', {
        precision: 5,
        scale: 2,
        unsigned: true,
        mode: 'number',
      }).notNull(),
      big: mysqlBigint('big', { mode: 'bigint', unsigned: true }).notNull(),
      bigAmt: decimal('big_amt', {
        precision: 5,
        unsigned: true,
        mode: 'bigint',
      }).notNull(),
      tm: mysqlTime('tm').notNull(),
      yr: year('yr').notNull(),
    });
    const mysqlInput = drizzleInput(mysqlRanged);
    const mysqlBase = {
      tiny: 255,
      amount: '1.20',
      qty: 1.2,
      big: 1n,
      bigAmt: 12n,
      tm: '12:00:00',
      yr: 2020,
    };
    await expect(validate(mysqlBase, mysqlInput)).resolves.toMatchObject({ tiny: 255 });
    await expect(validate({ ...mysqlBase, tiny: 256 }, mysqlInput)).rejects.toThrow();
    await expect(validate({ ...mysqlBase, tiny: -1 }, mysqlInput)).rejects.toThrow();
    await expect(
      validate({ ...mysqlBase, amount: '-1.20' }, mysqlInput),
    ).rejects.toThrow();
    await expect(validate({ ...mysqlBase, qty: -1 }, mysqlInput)).rejects.toThrow();
    await expect(validate({ ...mysqlBase, qty: 1234.56 }, mysqlInput)).rejects.toThrow();
    await expect(validate({ ...mysqlBase, qty: 12.345 }, mysqlInput)).rejects.toThrow();
    await expect(validate({ ...mysqlBase, big: -1n }, mysqlInput)).rejects.toThrow();
    await expect(validate({ ...mysqlBase, bigAmt: -1n }, mysqlInput)).rejects.toThrow();
    await expect(
      validate({ ...mysqlBase, bigAmt: 100000n }, mysqlInput),
    ).rejects.toThrow();
    await expect(validate({ ...mysqlBase, amount: 'NaN' }, mysqlInput)).rejects.toThrow();
    await expect(
      validate({ ...mysqlBase, qty: Number.NaN }, mysqlInput),
    ).rejects.toThrow();

    const scaledBig = mysqlTable('scaled_big', {
      amount: decimal('amount', {
        precision: 5,
        scale: 2,
        mode: 'bigint',
      }).notNull(),
    });
    const scaledBigInput = drizzleInput(scaledBig);
    await expect(validate({ amount: 999n }, scaledBigInput)).resolves.toMatchObject({
      amount: 999n,
    });
    await expect(validate({ amount: 1000n }, scaledBigInput)).rejects.toThrow();
    await expect(validate({ amount: -999n }, scaledBigInput)).resolves.toMatchObject({
      amount: -999n,
    });
    await expect(validate({ amount: -1000n }, scaledBigInput)).rejects.toThrow();

    const pgScaledBig = pgTable('pg_scaled_big', {
      amount: numeric('amount', {
        precision: 5,
        scale: 2,
        mode: 'bigint',
      }).notNull(),
    });
    const pgScaledBigInput = drizzleInput(pgScaledBig);
    await expect(validate({ amount: 999n }, pgScaledBigInput)).resolves.toMatchObject({
      amount: 999n,
    });
    await expect(validate({ amount: 1000n }, pgScaledBigInput)).rejects.toThrow();

    const zeroInt = mysqlTable('zero_int', {
      amount: decimal('amount', {
        precision: 2,
        scale: 2,
        mode: 'bigint',
      }).notNull(),
    });
    const zeroIntInput = drizzleInput(zeroInt);
    await expect(validate({ amount: 0n }, zeroIntInput)).resolves.toMatchObject({
      amount: 0n,
    });
    await expect(validate({ amount: 1n }, zeroIntInput)).rejects.toThrow();
    await expect(
      validate({ ...mysqlBase, tm: '99:99:99' }, mysqlInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlBase, tm: '838:59:59' }, mysqlInput),
    ).resolves.toMatchObject({ tm: '838:59:59' });
    await expect(
      validate({ ...mysqlBase, tm: '-838:59:59' }, mysqlInput),
    ).resolves.toMatchObject({ tm: '-838:59:59' });
    await expect(
      validate({ ...mysqlBase, tm: '838:59:59.000000' }, mysqlInput),
    ).resolves.toMatchObject({ tm: '838:59:59.000000' });
    await expect(
      validate({ ...mysqlBase, tm: '839:00:00' }, mysqlInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlBase, tm: '838:59:59.000001' }, mysqlInput),
    ).rejects.toThrow();
    await expect(validate({ ...mysqlBase, yr: 2156 }, mysqlInput)).rejects.toThrow();
    await expect(validate({ ...mysqlBase, yr: 0 }, mysqlInput)).resolves.toMatchObject({
      yr: 0,
    });
    await expect(validate({ ...mysqlBase, yr: 1901 }, mysqlInput)).resolves.toMatchObject(
      {
        yr: 1901,
      },
    );
    await expect(validate({ ...mysqlBase, yr: 1900 }, mysqlInput)).rejects.toThrow();
    await expect(validate({ ...mysqlBase, yr: 20 }, mysqlInput)).rejects.toThrow();
    await ensureI18nLanguage('en-US');
    await I18n.provider('en-US', async () => {
      await expect(validate({ ...mysqlBase, yr: 1900 }, mysqlInput)).rejects.toThrow(
        'The column value is invalid',
      );
    });

    const mysqlTemporal = mysqlTable('mysql_temporal', {
      day: mysqlDate('day', { mode: 'string' }).notNull(),
      dayObj: mysqlDate('day_obj').notNull(),
      dt: datetime('dt', { mode: 'string' }).notNull(),
      ts: mysqlTimestamp('ts', { mode: 'string' }).notNull(),
      tsObj: mysqlTimestamp('ts_obj').notNull(),
      deci: decimal('deci').notNull(),
      flo: float('flo').notNull(),
      dbl: double('dbl').notNull(),
      yr: year('yr'),
    });
    const mysqlTemporalInput = drizzleInput(mysqlTemporal);
    const mysqlTemporalBase = {
      day: '2020-01-02',
      dayObj: new Date('2020-01-02T00:00:00.000Z'),
      dt: '2020-01-02 00:00:00',
      ts: '2020-01-02 00:00:00',
      tsObj: new Date('2020-01-02T00:00:00.000Z'),
      deci: '1',
      flo: 1.5,
      dbl: 1e39,
    };
    await expect(validate(mysqlTemporalBase, mysqlTemporalInput)).resolves.toMatchObject({
      deci: '1',
      dbl: 1e39,
    });
    await expect(
      validate({ ...mysqlTemporalBase, day: '0999-12-31' }, mysqlTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTemporalBase, day: '1000-01-01' }, mysqlTemporalInput),
    ).resolves.toMatchObject({ day: '1000-01-01' });
    await expect(
      validate(
        { ...mysqlTemporalBase, dayObj: new Date('0999-12-31T00:00:00.000Z') },
        mysqlTemporalInput,
      ),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTemporalBase, dt: '0999-12-31 00:00:00' }, mysqlTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate(
        { ...mysqlTemporalBase, dt: '2020-01-02 00:00:00.1234567' },
        mysqlTemporalInput,
      ),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTemporalBase, ts: '1969-12-31 23:59:59' }, mysqlTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTemporalBase, ts: '2039-01-01 00:00:00' }, mysqlTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate(
        { ...mysqlTemporalBase, ts: '1970-01-01 00:00:01+00:00' },
        mysqlTemporalInput,
      ),
    ).resolves.toMatchObject({ ts: '1970-01-01 00:00:01+00:00' });
    await expect(
      validate(
        { ...mysqlTemporalBase, ts: '1970-01-01 00:00:00+00:00' },
        mysqlTemporalInput,
      ),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTemporalBase, ts: '2020-01-02 00:00:00Z' }, mysqlTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate(
        { ...mysqlTemporalBase, ts: '2020-01-02 00:00:00+08' },
        mysqlTemporalInput,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        { ...mysqlTemporalBase, ts: '2020-01-02 00:00:00+14:00' },
        mysqlTemporalInput,
      ),
    ).resolves.toMatchObject({ ts: '2020-01-02 00:00:00+14:00' });
    await expect(
      validate(
        { ...mysqlTemporalBase, ts: '2020-01-02 00:00:00+14:01' },
        mysqlTemporalInput,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        { ...mysqlTemporalBase, ts: '2020-01-02 00:00:00-00:00' },
        mysqlTemporalInput,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        { ...mysqlTemporalBase, dt: '2020-01-02 00:00:00+08:00' },
        mysqlTemporalInput,
      ),
    ).resolves.toMatchObject({ dt: '2020-01-02 00:00:00+08:00' });
    await expect(
      validate(
        { ...mysqlTemporalBase, tsObj: new Date('1970-01-01T00:00:00.000Z') },
        mysqlTemporalInput,
      ),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTemporalBase, deci: '1.20' }, mysqlTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTemporalBase, deci: '0.5' }, mysqlTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTemporalBase, deci: '0.12e2' }, mysqlTemporalInput),
    ).resolves.toMatchObject({ deci: '0.12e2' });
    await expect(
      validate({ ...mysqlTemporalBase, deci: '12345678901' }, mysqlTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTemporalBase, flo: 1e39 }, mysqlTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...mysqlTemporalBase, yr: 1900 }, mysqlTemporalInput),
    ).rejects.toThrow();

    const ssTemporal = singlestoreTable('ss_temporal', {
      tm: ssTime('tm').notNull(),
      ts: ssTimestamp('ts_str', { mode: 'string' }).notNull(),
      yr: ssYear('yr').notNull(),
      flo: ssFloat('flo').notNull(),
    });
    const ssTemporalInput = drizzleInput(ssTemporal);
    const ssTemporalBase = {
      tm: '12:00:00',
      ts: '2020-01-02 00:00:00',
      yr: 2020,
      flo: 1.5,
    };
    await expect(validate(ssTemporalBase, ssTemporalInput)).resolves.toMatchObject({
      tm: '12:00:00',
    });
    await expect(
      validate({ ...ssTemporalBase, tm: '839:00:00' }, ssTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...ssTemporalBase, ts: '1970-01-01 00:00:01' }, ssTemporalInput),
    ).resolves.toMatchObject({ ts: '1970-01-01 00:00:01' });
    await expect(
      validate({ ...ssTemporalBase, ts: '1970-01-01 00:00:00' }, ssTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...ssTemporalBase, ts: '2038-01-19 03:14:07.999999' }, ssTemporalInput),
    ).resolves.toMatchObject({ ts: '2038-01-19 03:14:07.999999' });
    await expect(
      validate({ ...ssTemporalBase, yr: 1900 }, ssTemporalInput),
    ).rejects.toThrow();
    await expect(
      validate({ ...ssTemporalBase, flo: 1e39 }, ssTemporalInput),
    ).rejects.toThrow();

    const defaults = mysqlTable('mysql_defaults', {
      ch: mysqlChar('ch').notNull(),
      bin: binary('bin').notNull(),
      tiny: tinytext('tiny').notNull(),
      txt: mysqlText('txt').notNull(),
      flo: float('flo', { precision: 7, scale: 4 }).notNull(),
    });
    const defaultsInput = drizzleInput(defaults);
    await expect(
      validate({ ch: 'a', bin: 'a', tiny: 't', txt: 't', flo: 12345.6 }, defaultsInput),
    ).resolves.toMatchObject({ ch: 'a', flo: 12345.6 });
    await expect(
      validate({ ch: 'ab', bin: 'a', tiny: 't', txt: 't', flo: 1.5 }, defaultsInput),
    ).rejects.toThrow();
    await expect(
      validate({ ch: 'a', bin: 'ab', tiny: 't', txt: 't', flo: 1.5 }, defaultsInput),
    ).rejects.toThrow();
    await expect(
      validate(
        { ch: 'a', bin: 'a', tiny: 'x'.repeat(256), txt: 't', flo: 1.5 },
        defaultsInput,
      ),
    ).rejects.toThrow();
    await expect(
      validate(
        { ch: 'a', bin: 'a', tiny: 'x'.repeat(255), txt: 't', flo: 1.5 },
        defaultsInput,
      ),
    ).resolves.toMatchObject({ tiny: 'x'.repeat(255) });
    await expect(
      validate(
        { ch: 'a', bin: 'a', tiny: 't', txt: 'x'.repeat(65_536), flo: 1.5 },
        defaultsInput,
      ),
    ).rejects.toThrow();

    const ssDefaults = singlestoreTable('ss_defaults', {
      ch: ssChar('ch').notNull(),
    });
    await expect(validate({ ch: 'a' }, drizzleInput(ssDefaults))).resolves.toMatchObject({
      ch: 'a',
    });
    await expect(validate({ ch: 'ab' }, drizzleInput(ssDefaults))).rejects.toThrow();

    const emptyTiny = mysqlTable('empty_tiny', {
      tiny: tinytext('tiny').notNull().default(''),
    });
    await expect(validate({ tiny: '' }, drizzleInput(emptyTiny))).resolves.toMatchObject({
      tiny: '',
    });
    await expect(validate({ tiny: '' }, drizzleOutput(emptyTiny))).rejects.toThrow();

    const pgRealTable = pgTable('pg_real', {
      score: real('score').notNull(),
    });
    await expect(validate({ score: 1e39 }, drizzleInput(pgRealTable))).rejects.toThrow();
  });
});

describe('drizzleInput / drizzleOutput 文档快照', () => {
  test('users 表的 input / output', () => {
    expect(toDocument(drizzleInput(users))).toMatchSnapshot();
    expect(toDocument(drizzleOutput(users))).toMatchSnapshot();
  });

  test('视图 output，含非列字段', () => {
    expect(toDocument(drizzleOutput(adults))).toMatchSnapshot();
    const labeled = pgView('labeled').as((qb) =>
      qb
        .select({
          id: users.id,
          label: sql<string>`'x'`.as('label'),
        })
        .from(users),
    );
    expect(toDocument(drizzleOutput(labeled))).toMatchSnapshot();
  });

  test('mysql / sqlite 代表列', () => {
    const members = mysqlTable('members', {
      id: int('id').autoincrement().primaryKey(),
      name: mysqlVarchar('name', { length: 4 }).notNull(),
      role: mysqlEnum('role', ['a', 'b']).notNull(),
    });
    expect(toDocument(drizzleInput(members))).toMatchSnapshot();
    expect(toDocument(drizzleOutput(members))).toMatchSnapshot();

    const notes = sqliteTable('notes', {
      id: sqliteInteger('id').primaryKey({ autoIncrement: true }),
      name: sqliteText('name').notNull(),
      active: sqliteInteger('active', { mode: 'boolean' }).notNull(),
      ts: sqliteInteger('ts', { mode: 'timestamp' }).notNull(),
      buf: blob('buf', { mode: 'buffer' }),
      meta: sqliteText('meta', { mode: 'json' }),
      role: sqliteText('role', { enum: ['a', 'b'] }),
      flag: sqliteText('flag').$type<'on' | 'off'>(),
    });
    expect(toDocument(drizzleInput(notes))).toMatchSnapshot();
    expect(toDocument(drizzleOutput(notes))).toMatchSnapshot();
  });

  test('point / line / geometry / vector', () => {
    const shapes = pgTable('shapes', {
      pt: point('pt').notNull(),
      ptxy: point('ptxy', { mode: 'xy' }).notNull(),
      ln: line('ln').notNull(),
      lnabc: line('lnabc', { mode: 'abc' }).notNull(),
      geo: geometry('geo', { type: 'point' }).notNull(),
      geoxy: geometry('geoxy', { type: 'point', mode: 'xy' }).notNull(),
      vec: vector('vec', { dimensions: 3 }).notNull(),
      half: halfvec('half', { dimensions: 2 }).notNull(),
    });
    expect(toDocument(drizzleInput(shapes))).toMatchSnapshot();
    expect(toDocument(drizzleOutput(shapes))).toMatchSnapshot();
  });

  test('空表', () => {
    const empty = pgTable('empty', {});
    expect(toDocument(drizzleInput(empty))).toMatchSnapshot();
    expect(toDocument(drizzleOutput(empty))).toMatchSnapshot();
  });

  test('pg 列类型变体', () => {
    expect(toDocument(drizzleInput(pgTypes))).toMatchSnapshot();
    expect(toDocument(drizzleOutput(pgTypes))).toMatchSnapshot();
  });

  test('mysql 列类型变体', () => {
    expect(toDocument(drizzleInput(mysqlTypes))).toMatchSnapshot();
    expect(toDocument(drizzleOutput(mysqlTypes))).toMatchSnapshot();
  });

  test('sqlite 列类型变体', () => {
    expect(toDocument(drizzleInput(sqliteTypes))).toMatchSnapshot();
    expect(toDocument(drizzleOutput(sqliteTypes))).toMatchSnapshot();
  });

  test('singlestore 列类型变体', () => {
    expect(toDocument(drizzleInput(ssTypes))).toMatchSnapshot();
    expect(toDocument(drizzleOutput(ssTypes))).toMatchSnapshot();
  });
});

describe('drizzleEnum', () => {
  test('接受枚举值，拒绝其它值', async () => {
    const moodRule = drizzleEnum(mood);
    expect(toDocument(moodRule)).toMatchSnapshot();
    await expect(validate('ok', moodRule)).resolves.toBe('ok');
    await expect(validate('nope', moodRule)).rejects.toThrow();
  });

  test('非法枚举对象失败', () => {
    expect(() => drizzleEnum({ enumValues: [] } as never)).toThrow(
      i18n.t('invalid_enum'),
    );
    expect(() => drizzleEnum(null as never)).toThrow(i18n.t('invalid_enum'));
    expect(() => drizzleEnum({} as never)).toThrow(i18n.t('invalid_enum'));
    expect(() => drizzleEnum({ enumValues: 'ab' } as never)).toThrow(
      i18n.t('invalid_enum'),
    );
    expect(() => drizzleEnum({ enumValues: [1, 2] } as never)).toThrow(
      i18n.t('invalid_enum'),
    );
  });

  test('带 enumValues 的普通对象可直接校验', async () => {
    const role = { enumValues: ['a', 'b'] as ['a', 'b'] };
    await expect(validate('a', drizzleEnum(role))).resolves.toBe('a');
  });

  test('对象式 pgEnum 与 mysqlEnum builder 可直接校验', async () => {
    const moodObj = pgEnum('mood_obj_enum', { Sad: 'sad', Ok: 'ok' });
    await expect(validate('ok', drizzleEnum(moodObj))).resolves.toBe('ok');
    await expect(validate('nope', drizzleEnum(moodObj))).rejects.toThrow();

    const role = mysqlEnum(['a', 'b']);
    await expect(validate('a', drizzleEnum(role))).resolves.toBe('a');
    await expect(validate('z', drizzleEnum(role))).rejects.toThrow();

    const named = mysqlEnum('role', ['a', 'b']);
    await expect(validate('b', drizzleEnum(named))).resolves.toBe('b');

    const roleObj = mysqlEnum({ A: 'a', B: 'b' });
    await expect(validate('a', drizzleEnum(roleObj))).resolves.toBe('a');
    await expect(validate('z', drizzleEnum(roleObj))).rejects.toThrow();

    const ssRole = singlestoreEnum(['a', 'b']);
    await expect(validate('b', drizzleEnum(ssRole))).resolves.toBe('b');
    await expect(validate('z', drizzleEnum(ssRole))).rejects.toThrow();
  });
});

describe('列元数据边界', () => {
  test('数组 / 长度辅助方法处理缺失字段', () => {
    expect(DrizzleSchema['arrayBaseColumn']({} as Column)).toBeUndefined();
    expect(
      DrizzleSchema['arrayBaseColumn']({ baseColumn: 'nope' } as unknown as Column),
    ).toBeUndefined();
    expect(DrizzleSchema['arraySize']({} as Column)).toBeUndefined();
    expect(
      DrizzleSchema['arraySize']({ size: '2' } as unknown as Column),
    ).toBeUndefined();
    expect(DrizzleSchema['stringLength']({} as Column)).toBeUndefined();
    expect(
      DrizzleSchema['stringLength']({ length: '2' } as unknown as Column),
    ).toBeUndefined();
    expect(DrizzleSchema['viewFieldValidator']({ _: { type: 1 } })).toBeTruthy();
    expect(DrizzleSchema['arrayValidator']({} as Column)).toBeTruthy();
    expect(DrizzleSchema['vectorDimensions']({} as Column)).toBeUndefined();
    expect(
      DrizzleSchema['vectorDimensions']({ dimensions: '3' } as unknown as Column),
    ).toBeUndefined();
    expect(DrizzleSchema['vectorValidator']({} as Column)).toBeTruthy();
    expect(DrizzleSchema['readEnumValues'](undefined)).toBeUndefined();
    expect(DrizzleSchema['readEnumValues']({ config: null })).toBeUndefined();
    expect(DrizzleSchema['readEnumValues']({ config: {} })).toBeUndefined();
    expect(
      DrizzleSchema['readEnumValues']({ config: { enumValues: [1] } }),
    ).toBeUndefined();
    expect(DrizzleSchema['enumValueList']('ab')).toBeUndefined();
    expect(
      DrizzleSchema['allowsEmptyDefault']({
        hasDefault: true,
        default: '',
      } as Column),
    ).toBe(true);
    expect(
      DrizzleSchema['allowsEmptyDefault']({
        hasDefault: true,
        default: 'x',
      } as Column),
    ).toBe(false);
    expect(
      DrizzleSchema['allowsEmptyDefault']({
        hasDefault: false,
        default: '',
      } as Column),
    ).toBe(false);
    expect(DrizzleSchema['integerRange']({ columnType: 'UnknownInt' } as Column)).toBe(
      undefined,
    );
    expect(
      DrizzleSchema['bigintRange']({ columnType: 'PgNumericBigInt' } as Column),
    ).toBe(undefined);
    expect(
      DrizzleSchema['bigintRange']({
        columnType: 'PgNumericBigInt',
        unsigned: true,
      } as unknown as Column),
    ).toEqual({ min: 0n, max: 18446744073709551615n });
    expect(DrizzleSchema['numericMeta']({} as Column, 'precision')).toBeUndefined();
    expect(
      DrizzleSchema['numericMeta']({ precision: '5' } as unknown as Column, 'precision'),
    ).toBeUndefined();
    expect(DrizzleSchema['columnFlag']({} as Column, 'unsigned')).toBeUndefined();
    expect(
      DrizzleSchema['columnFlag']({ config: null } as unknown as Column, 'unsigned'),
    ).toBeUndefined();
    expect(
      DrizzleSchema['columnFlag']({ config: {} } as unknown as Column, 'unsigned'),
    ).toBeUndefined();
    expect(
      DrizzleSchema['columnFlag'](
        { config: { unsigned: true } } as unknown as Column,
        'unsigned',
      ),
    ).toBe(true);
    expect(DrizzleSchema['isIsoDate']('2020-13-01')).toBe(false);
    expect(DrizzleSchema['isIsoDate']('not-a-date')).toBe(false);
    expect(DrizzleSchema['isIsoDate']('0001-01-01')).toBe(true);
    expect(DrizzleSchema['isIsoDate']('0099-12-31')).toBe(true);
    expect(DrizzleSchema['isIsoDate']('0000-01-01')).toBe(false);
    expect(DrizzleSchema['isMysqlDate']('0999-12-31')).toBe(false);
    expect(DrizzleSchema['isMysqlDate']('1000-01-01')).toBe(true);
    expect(DrizzleSchema['isYear'](0)).toBe(true);
    expect(DrizzleSchema['isYear'](1901)).toBe(true);
    expect(DrizzleSchema['isYear'](2155)).toBe(true);
    expect(DrizzleSchema['isYear'](1900)).toBe(false);
    expect(DrizzleSchema['isMysqlTime']('838:00:00')).toBe(true);
    expect(DrizzleSchema['isMysqlTime']('838:59:00')).toBe(true);
    expect(DrizzleSchema['isMysqlTime']('839:00:00')).toBe(false);
    expect(DrizzleSchema['isMysqlTime']('nope')).toBe(false);
    expect(DrizzleSchema['parseTimestamp']('nope')).toBeUndefined();
    expect(DrizzleSchema['parseTimestamp']('2020-01-02 00:00')).toMatchObject({
      second: 0,
      micro: 0,
    });
    expect(DrizzleSchema['parseTimestamp']('2020-01-02 00:00:00.123')).toMatchObject({
      micro: 123000,
    });
    expect(DrizzleSchema['parseTimestamp']('2020-01-02 00:00:00Z')).toMatchObject({
      offsetMinutes: 0,
      zone: 'Z',
    });
    expect(DrizzleSchema['parseTimestamp']('2020-01-02 00:00:00')).toMatchObject({
      zone: undefined,
    });
    expect(DrizzleSchema['parseTimestamp']('2020-01-02 00:00:00+08')).toMatchObject({
      offsetMinutes: 480,
    });
    expect(DrizzleSchema['parseTimestamp']('2020-01-02 00:00:00+0800')).toMatchObject({
      offsetMinutes: 480,
    });
    expect(DrizzleSchema['parseTimestamp']('2020-01-02 00:00:00-08:00')).toMatchObject({
      offsetMinutes: -480,
    });
    expect(DrizzleSchema['isMysqlTimestamp']('2020-01-02')).toBe(false);
    expect(DrizzleSchema['isMysqlTimestamp']('2020-02-31 00:00:00')).toBe(false);
    expect(DrizzleSchema['isMysqlTimestamp']('1970-01-01 08:00:01+08:00')).toBe(true);
    expect(DrizzleSchema['isSingleStoreTimestamp']('2020-01-02')).toBe(false);
    expect(DrizzleSchema['isSingleStoreTimestamp']('2020-02-31 00:00:00')).toBe(false);
    expect(DrizzleSchema['isSingleStoreTimestamp']('1970-01-01 00:00:01+08:00')).toBe(
      true,
    );
    expect(
      DrizzleSchema['numericMeta']({ columnType: 'MySqlDecimal' } as Column, 'precision'),
    ).toBe(10);
    expect(
      DrizzleSchema['numericMeta']({ columnType: 'MySqlDecimal' } as Column, 'scale'),
    ).toBe(0);
    expect(DrizzleSchema['isFloat32Column']({ columnType: 'PgReal' } as Column)).toBe(
      true,
    );
    expect(DrizzleSchema['isFloat32Column']({ columnType: 'MySqlFloat' } as Column)).toBe(
      true,
    );
    expect(
      DrizzleSchema['isFloat32Column']({
        columnType: 'MySqlFloat',
        precision: 30,
      } as unknown as Column),
    ).toBe(false);
    expect(
      DrizzleSchema['isFloat32Column']({
        columnType: 'MySqlFloat',
        precision: 7,
        scale: 4,
      } as unknown as Column),
    ).toBe(true);
    expect(
      DrizzleSchema['isFloat32Column']({ columnType: 'MySqlDouble' } as Column),
    ).toBe(false);
    expect(
      DrizzleSchema['dateValidator']({ columnType: 'PgDate' } as Column),
    ).toBeTruthy();
    expect(DrizzleSchema['isInet']('127.0.0.1/x')).toBe(false);
    expect(DrizzleSchema['isInet']('::1/128')).toBe(true);
    expect(DrizzleSchema['isInet']('127.0.0.1')).toBe(true);
    expect(DrizzleSchema['isInet']('192.168')).toBe(false);
    expect(DrizzleSchema['isSparseVector']('{}/3', 3)).toBe(true);
    expect(DrizzleSchema['isSparseVector']('{1:1,1:2}/3', 3)).toBe(false);
    expect(DrizzleSchema['numericDigits']('abc')).toBeUndefined();
    expect(DrizzleSchema['numericDigits']('1.20e1')).toEqual({ integer: 2, fraction: 0 });
    expect(DrizzleSchema['numericDigits']('1.2e-2')).toEqual({ integer: 1, fraction: 3 });
    expect(DrizzleSchema['numericDigits']('1.20e-2')).toEqual({
      integer: 1,
      fraction: 3,
    });
    expect(DrizzleSchema['numericDigits']('1.2e3')).toEqual({ integer: 4, fraction: 0 });
    expect(DrizzleSchema['numericDigits']('0.0')).toEqual({ integer: 1, fraction: 0 });
    expect(DrizzleSchema['numericDigits']('0.5')).toEqual({ integer: 1, fraction: 1 });
    expect(DrizzleSchema['numericDigits']('0.001')).toEqual({ integer: 1, fraction: 3 });
    expect(DrizzleSchema['numericDigits']('0.12')).toEqual({ integer: 1, fraction: 2 });
    expect(DrizzleSchema['numericDigits']('0.50')).toEqual({ integer: 1, fraction: 1 });
    expect(DrizzleSchema['numericDigits']('.5')).toEqual({ integer: 1, fraction: 1 });
    expect(DrizzleSchema['numericDigits']('00.5')).toEqual({ integer: 1, fraction: 1 });
    expect(DrizzleSchema['numericDigits']('012.3')).toEqual({ integer: 2, fraction: 1 });
    expect(DrizzleSchema['numericDigits']('012')).toEqual({ integer: 2, fraction: 0 });
    expect(DrizzleSchema['numericDigits']('0.12e2')).toEqual({ integer: 2, fraction: 0 });
    expect(DrizzleSchema['numericDigits']('-0.5')).toEqual({ integer: 1, fraction: 1 });
    expect(DrizzleSchema['numericDigits']('+0.5')).toEqual({ integer: 1, fraction: 1 });
    expect(DrizzleSchema['numericDigits']('12.3400')).toEqual({
      integer: 2,
      fraction: 2,
    });
    expect(DrizzleSchema['isSparseVector']('{1}/3', 3)).toBe(false);
    expect(DrizzleSchema['isInet']('::1/129')).toBe(false);
    expect(DrizzleSchema['numericStringFits']('-1', undefined, undefined, true)).toBe(
      false,
    );
    expect(DrizzleSchema['numericStringFits']('12.3', 5, undefined, false)).toBe(false);
    expect(DrizzleSchema['numericStringFits']('1234.56', 5, 2, false)).toBe(false);
    expect(DrizzleSchema['numericStringFits']('1.234', undefined, 2, false)).toBe(false);
    expect(DrizzleSchema['numericStringFits']('1.23', undefined, 2, false)).toBe(true);
    expect(DrizzleSchema['numericStringFits']('123.45', 5, 2, false)).toBe(true);
    expect(DrizzleSchema['numericStringFits']('123456', 5, undefined, false)).toBe(false);
    expect(DrizzleSchema['numericStringFits']('12345', 5, undefined, false)).toBe(true);
    expect(DrizzleSchema['numericStringFits']('1.2', undefined, undefined, false)).toBe(
      true,
    );
    expect(DrizzleSchema['numericStringFits']('0.5', 10, 0, false)).toBe(false);
    expect(DrizzleSchema['numericStringFits']('0.12', 5, 2, false)).toBe(true);
    expect(DrizzleSchema['numericStringFits']('0.123', 5, 2, false)).toBe(false);
    expect(DrizzleSchema['numericStringFits']('0.12e2', 2, 0, false)).toBe(true);
    expect(DrizzleSchema['numericStringFits']('012', 2, 0, false)).toBe(true);
    expect(DrizzleSchema['numericStringFits']('1.20e-2', 5, 3, false)).toBe(true);
    expect(DrizzleSchema['numericStringFits']('NaN', undefined, undefined, false)).toBe(
      false,
    );
    expect(
      DrizzleSchema['numericStringFits']('NaN', undefined, undefined, false, true),
    ).toBe(true);
    expect(DrizzleSchema['numericStringFits']('abc', 5, 2, false)).toBe(false);
    expect(DrizzleSchema['numericDigits']('NaN')).toBeUndefined();
    expect(DrizzleSchema['numericStringFits']('abc', undefined, undefined, false)).toBe(
      false,
    );
    expect(
      DrizzleSchema['formattedStringValidator']({
        columnType: 'PgBinaryVector',
      } as Column),
    ).toBeTruthy();
    expect(
      DrizzleSchema['formattedStringValidator']({
        columnType: 'PgSparseVector',
      } as Column),
    ).toBeTruthy();
    expect(DrizzleSchema['stringLength']({ columnType: 'PgChar' } as Column)).toBe(1);
    expect(DrizzleSchema['stringLength']({ columnType: 'MySqlChar' } as Column)).toBe(1);
    expect(DrizzleSchema['stringLength']({ columnType: 'MySqlBinary' } as Column)).toBe(
      1,
    );
    expect(
      DrizzleSchema['stringLength']({ columnType: 'SingleStoreChar' } as Column),
    ).toBe(1);
    expect(
      DrizzleSchema['stringLength']({ columnType: 'SingleStoreBinary' } as Column),
    ).toBe(1);
    expect(DrizzleSchema['textByteLimit']({} as Column)).toBeUndefined();
    expect(
      DrizzleSchema['textByteLimit']({ columnType: 'MySqlText' } as Column),
    ).toBeUndefined();
    expect(
      DrizzleSchema['textByteLimit']({
        columnType: 'MySqlText',
        textType: 'tinytext',
      } as unknown as Column),
    ).toBe(255);
    expect(
      DrizzleSchema['textByteLimit']({
        columnType: 'MySqlText',
        textType: 'mediumtext',
      } as unknown as Column),
    ).toBe(16_777_215);
    expect(
      DrizzleSchema['textByteLimit']({
        columnType: 'SingleStoreText',
        textType: 'longtext',
      } as unknown as Column),
    ).toBe(4_294_967_295);
    expect(
      DrizzleSchema['textByteLimit']({
        columnType: 'MySqlText',
        textType: 'unknown',
      } as unknown as Column),
    ).toBeUndefined();
    expect(DrizzleSchema['isMysqlDateTime']('2020-01-02 00:00:00')).toBe(true);
    expect(DrizzleSchema['isMysqlDateTime']('0999-12-31 00:00:00')).toBe(false);
    expect(DrizzleSchema['isMysqlDateTime']('2020-01-02')).toBe(false);
    expect(DrizzleSchema['isMysqlOffset'](undefined)).toBe(true);
    expect(DrizzleSchema['isMysqlOffset']('+14:00')).toBe(true);
    expect(DrizzleSchema['isMysqlOffset']('-14:00')).toBe(true);
    expect(DrizzleSchema['isMysqlOffset']('+14:01')).toBe(false);
    expect(DrizzleSchema['isMysqlOffset']('-00:00')).toBe(false);
    expect(DrizzleSchema['isMysqlOffset']('Z')).toBe(false);
    expect(DrizzleSchema['isMysqlOffset']('+08')).toBe(false);
    expect(DrizzleSchema['isCidr']('127.0.0.0/24')).toBe(true);
    expect(DrizzleSchema['isCidr']('127.0.0.1/24')).toBe(false);
    expect(DrizzleSchema['isCidr']('127.0.0.1')).toBe(true);
    expect(DrizzleSchema['isCidr']('not-a-cidr')).toBe(false);
    expect(DrizzleSchema['isCidr']('::')).toBe(true);
    expect(DrizzleSchema['isCidr']('::1/128')).toBe(true);
    expect(DrizzleSchema['cidrHostBitsClear']('127.0.0.0', 0)).toBe(false);
    expect(DrizzleSchema['cidrHostBitsClear']('0.0.0.0', 0)).toBe(true);
    expect(DrizzleSchema['cidrHostBitsClear']('not-ip', 24)).toBe(false);
    expect(DrizzleSchema['addressBytes']('127.0.0.1')).toEqual(
      Uint8Array.from([127, 0, 0, 1]),
    );
    expect(DrizzleSchema['addressBytes']('nope')).toBeUndefined();
    expect(DrizzleSchema['addressBytes']('192.168')).toBeUndefined();
    expect(DrizzleSchema['addressBytes']('::1')).toEqual(
      Uint8Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]),
    );
    expect(DrizzleSchema['addressBytes']('::ffff:127.0.0.1')).toEqual(
      Uint8Array.from([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0xff, 0xff, 127, 0, 0, 1]),
    );
    expect(DrizzleSchema['addressBytes']('2001:db8::1')).toBeTruthy();
    expect(DrizzleSchema['addressBytes']('2001:db8:0:0:0:0:0:1')).toEqual(
      Uint8Array.from([0x20, 0x01, 0x0d, 0xb8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]),
    );
    expect(DrizzleSchema['addressBytes']('fe80::')).toBeTruthy();
    expect(DrizzleSchema['isMysqlTimestamp']('2020-01-02 00:00:00Z')).toBe(false);
  });
});
