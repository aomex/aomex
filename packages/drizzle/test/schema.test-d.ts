import type { InferInsertModel, InferSelectModel } from 'drizzle-orm';
import { sql } from 'drizzle-orm';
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
  varbinary,
  varchar as mysqlVarchar,
  year,
} from 'drizzle-orm/mysql-core';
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
import { expectType, type TypeEqual } from 'ts-expect';
import {
  drizzleEnum,
  drizzleInput,
  drizzleOutput,
  type DrizzleInputSchema,
  type DrizzleInputShape,
  type DrizzleOutputSchema,
  type DrizzleOutputShape,
  type DrizzleViewOutputShape,
} from '../src/index';
import type {
  AnyOfValidator,
  AnyValidator,
  ArrayValidator,
  BooleanValidator,
  DateValidator,
  EnumValidator,
  IntValidator,
  NumberValidator,
  ObjectValidator,
  StringValidator,
  TupleValidator,
  UuidValidator,
  Validator,
  ValidatorSchema,
} from '@aomex/common';

const mood = pgEnum('mood', ['sad', 'ok']);
const moodObj = pgEnum('mood_obj', { Sad: 'sad', Ok: 'ok' } as const);
const moodObjWide = pgEnum('mood_obj_wide', { Sad: 'sad', Ok: 'ok' });

const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  nick: text('nick'),
  age: integer('age').notNull().default(0),
  mood: mood('mood'),
  moodObj: moodObj('mood_obj'),
  moodObjWide: moodObjWide('mood_obj_wide'),
  meta: json('meta'),
  amount: numeric('amount').notNull(),
  always: integer('always').generatedAlwaysAs(sql`1`),
  ident: integer('ident').generatedAlwaysAsIdentity(),
  bydef: integer('bydef').generatedByDefaultAsIdentity(),
  tags: text('tags').array(),
  flag: text('flag').$type<'on' | 'off'>().notNull(),
  pt: point('pt').notNull(),
  ptxy: point('ptxy', { mode: 'xy' }).notNull(),
  ln: line('ln').notNull(),
  vec: vector('vec', { dimensions: 3 }).notNull(),
});

const input = drizzleInput(users);
const output = drizzleOutput(users);
const adults = pgView('adults').as((qb) =>
  qb.select({ id: users.id, name: users.name, nick: users.nick }).from(users),
);

type Input = Validator.Infer<typeof input>;
type Output = Validator.Infer<typeof output>;

expectType<TypeEqual<Input['name'], string>>(true);
expectType<TypeEqual<Input['id'], number | undefined>>(true);
expectType<TypeEqual<Input['nick'], string | null | undefined>>(true);
expectType<TypeEqual<Input['age'], number | undefined>>(true);
expectType<TypeEqual<Input['mood'], 'sad' | 'ok' | null | undefined>>(true);
expectType<TypeEqual<Input['moodObj'], 'sad' | 'ok' | null | undefined>>(true);
expectType<TypeEqual<Input['moodObjWide'], string | null | undefined>>(true);
expectType<
  TypeEqual<Input['meta'], unknown[] | { [K: string]: unknown } | null | undefined>
>(true);
expectType<TypeEqual<Input['amount'], string>>(true);
expectType<TypeEqual<'always' extends keyof Input ? true : false, false>>(true);
expectType<TypeEqual<'ident' extends keyof Input ? true : false, false>>(true);
expectType<TypeEqual<Input['bydef'], number | undefined>>(true);
expectType<TypeEqual<Input['tags'], string[] | null | undefined>>(true);
expectType<TypeEqual<Input['flag'], 'on' | 'off'>>(true);
expectType<TypeEqual<Input['pt'], [number, number]>>(true);
expectType<TypeEqual<Input['ptxy'], { x: number; y: number }>>(true);
expectType<TypeEqual<Input['ln'], [number, number, number]>>(true);
expectType<TypeEqual<Input['vec'], number[]>>(true);
expectType<TypeEqual<Output['always'], number | null>>(true);
expectType<TypeEqual<Output['ident'], number>>(true);
expectType<TypeEqual<Output['meta'], unknown[] | { [K: string]: unknown } | null>>(true);

const typedJson = pgTable('typed_json', {
  meta: json('meta').$type<{ a: number }>(),
  tags: json('tags').$type<string[]>(),
});
const typedJsonInput = drizzleInput(typedJson);
type TypedJsonInput = Validator.Infer<typeof typedJsonInput>;
expectType<TypeEqual<TypedJsonInput['meta'], { a: number } | null | undefined>>(true);
expectType<TypeEqual<TypedJsonInput['tags'], string[] | null | undefined>>(true);
expectType<TypeEqual<Output['flag'], 'on' | 'off'>>(true);

expectType<TypeEqual<Output['id'], number>>(true);
expectType<TypeEqual<Output['name'], string>>(true);
expectType<TypeEqual<Output['nick'], string | null>>(true);
expectType<TypeEqual<Output['age'], number>>(true);

type Insert = InferInsertModel<typeof users>;
type Select = InferSelectModel<typeof users>;
expectType<TypeEqual<Input['moodObjWide'], Insert['moodObjWide']>>(true);
expectType<TypeEqual<Input['name'], Insert['name']>>(true);
expectType<TypeEqual<Input['flag'], Insert['flag']>>(true);
expectType<TypeEqual<Output['name'], Select['name']>>(true);
expectType<TypeEqual<Output['flag'], Select['flag']>>(true);

const viewOut = drizzleOutput(adults);
expectType<
  TypeEqual<
    Validator.Infer<typeof viewOut>,
    { id: number; name: string; nick: string | null }
  >
>(true);

const moodRule = drizzleEnum(mood);
expectType<TypeEqual<Validator.Infer<typeof moodRule>, 'sad' | 'ok'>>(true);

const moodObjRule = drizzleEnum(moodObj);
expectType<TypeEqual<Validator.Infer<typeof moodObjRule>, 'sad' | 'ok'>>(true);

const moodObjWideRule = drizzleEnum(moodObjWide);
expectType<TypeEqual<Validator.Infer<typeof moodObjWideRule>, string>>(true);

const roleRule = drizzleEnum({ enumValues: ['a', 'b'] as ['a', 'b'] });
expectType<TypeEqual<Validator.Infer<typeof roleRule>, 'a' | 'b'>>(true);

const mysqlRole = mysqlEnum(['a', 'b']);
const mysqlRoleRule = drizzleEnum(mysqlRole);
expectType<TypeEqual<Validator.Infer<typeof mysqlRoleRule>, 'a' | 'b'>>(true);

const mysqlRoleObj = mysqlEnum({ A: 'a', B: 'b' } as const);
const mysqlRoleObjRule = drizzleEnum(mysqlRoleObj);
expectType<TypeEqual<Validator.Infer<typeof mysqlRoleObjRule>, 'a' | 'b'>>(true);

const mysqlRoleObjWide = mysqlEnum({ A: 'a', B: 'b' });
const mysqlRoleObjWideRule = drizzleEnum(mysqlRoleObjWide);
expectType<TypeEqual<Validator.Infer<typeof mysqlRoleObjWideRule>, string>>(true);

const members = mysqlTable('members', {
  role: mysqlEnum('role', ['a', 'b']).notNull(),
  roleObj: mysqlEnum('roleObj', { A: 'a', B: 'b' } as const).notNull(),
  roleObjWide: mysqlEnum('roleObjWide', { A: 'a', B: 'b' }).notNull(),
});
const memberInput = drizzleInput(members);
type MemberInput = Validator.Infer<typeof memberInput>;
expectType<TypeEqual<MemberInput['role'], 'a' | 'b'>>(true);
expectType<TypeEqual<MemberInput['roleObj'], 'a' | 'b'>>(true);
expectType<TypeEqual<MemberInput['roleObjWide'], string>>(true);

const notes = sqliteTable('notes', {
  name: sqliteText('name').notNull(),
  role: sqliteText('role', { enum: ['x', 'y'] }).notNull(),
  flag: sqliteText('flag').$type<'on' | 'off'>().notNull(),
});
const noteInput = drizzleInput(notes);
type NoteInput = Validator.Infer<typeof noteInput>;
expectType<TypeEqual<NoteInput['name'], string>>(true);
expectType<TypeEqual<NoteInput['role'], 'x' | 'y'>>(true);
expectType<TypeEqual<NoteInput['flag'], 'on' | 'off'>>(true);

declare const maybeFlag: 'maybe';
// @ts-expect-error $type 联合不能接受其它字符串
const badFlag: Input['flag'] = maybeFlag;
void badFlag;

// @ts-expect-error 必须传入表
drizzleInput({});

// @ts-expect-error 视图不能当 input
drizzleInput(adults);

// @ts-expect-error 不能省略参数
drizzleInput();

// @ts-expect-error output 也要表或视图
drizzleOutput(1);

// @ts-expect-error 枚举必须带 enumValues
drizzleEnum(['sad', 'ok']);

// @ts-expect-error 不能传入普通对象
drizzleEnum({ foo: 1 });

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
  uid: uuid('uid').notNull(),
  uidOpt: uuid('uid_opt'),
  uidGen: uuid('uid_gen').notNull().defaultRandom(),
  uids: uuid('uids').array().notNull(),
});
const pgTypesInput = drizzleInput(pgTypes);
const pgTypesOutput = drizzleOutput(pgTypes);
type PgTypesInput = Validator.Infer<typeof pgTypesInput>;
type PgTypesOutput = Validator.Infer<typeof pgTypesOutput>;
type PgTypesInsert = InferInsertModel<typeof pgTypes>;
type PgTypesSelect = InferSelectModel<typeof pgTypes>;

expectType<TypeEqual<PgTypesInput['small'], number>>(true);
expectType<TypeEqual<PgTypesInput['smallSerial'], number | undefined>>(true);
expectType<TypeEqual<PgTypesInput['big53'], number>>(true);
expectType<TypeEqual<PgTypesInput['bigSerial53'], number | undefined>>(true);
expectType<TypeEqual<PgTypesInput['bigSerial64'], bigint | undefined>>(true);
expectType<TypeEqual<PgTypesInput['dbl'], number>>(true);
expectType<TypeEqual<PgTypesInput['qty'], number>>(true);
expectType<TypeEqual<PgTypesInput['numBig'], bigint>>(true);
expectType<TypeEqual<PgTypesInput['day'], string>>(true);
expectType<TypeEqual<PgTypesInput['dayObj'], Date>>(true);
expectType<TypeEqual<PgTypesInput['clock'], string>>(true);
expectType<TypeEqual<PgTypesInput['span'], string>>(true);
expectType<TypeEqual<PgTypesInput['ip'], string>>(true);
expectType<TypeEqual<PgTypesInput['net'], string>>(true);
expectType<TypeEqual<PgTypesInput['mac'], string>>(true);
expectType<TypeEqual<PgTypesInput['mac8'], string>>(true);
expectType<TypeEqual<PgTypesInput['vc'], string>>(true);
expectType<TypeEqual<PgTypesInput['vcEnum'], 'x' | 'y'>>(true);
expectType<TypeEqual<PgTypesInput['txtEnum'], 'p' | 'q'>>(true);
expectType<TypeEqual<PgTypesInput['meta'], unknown[] | { [K: string]: unknown }>>(true);
expectType<TypeEqual<PgTypesInput['metaBin'], unknown[] | { [K: string]: unknown }>>(
  true,
);
expectType<TypeEqual<PgTypesInput['metas'], unknown[]>>(true);
expectType<TypeEqual<PgTypesInput['mood'], 'sad' | 'ok'>>(true);
expectType<TypeEqual<PgTypesInput['moods'], ('sad' | 'ok')[]>>(true);
expectType<TypeEqual<PgTypesInput['bits'], string>>(true);
expectType<TypeEqual<PgTypesInput['sparse'], string>>(true);
expectType<TypeEqual<PgTypesInput['uid'], string>>(true);
expectType<TypeEqual<PgTypesInput['uidOpt'], string | null | undefined>>(true);
expectType<TypeEqual<PgTypesInput['uidGen'], string | undefined>>(true);
expectType<TypeEqual<PgTypesInput['uids'], string[]>>(true);
expectType<TypeEqual<PgTypesOutput['uid'], string>>(true);
expectType<TypeEqual<PgTypesOutput['uidOpt'], string | null>>(true);
expectType<TypeEqual<PgTypesInput['uid'], PgTypesInsert['uid']>>(true);
expectType<TypeEqual<PgTypesOutput['uid'], PgTypesSelect['uid']>>(true);
expectType<TypeEqual<PgTypesInput['uids'], PgTypesInsert['uids']>>(true);
expectType<TypeEqual<PgTypesOutput['uids'], PgTypesSelect['uids']>>(true);
expectType<TypeEqual<PgTypesOutput['smallSerial'], number>>(true);
expectType<TypeEqual<PgTypesOutput['bigSerial64'], bigint>>(true);
expectType<TypeEqual<PgTypesInput['qty'], PgTypesInsert['qty']>>(true);
expectType<TypeEqual<PgTypesInput['numBig'], PgTypesInsert['numBig']>>(true);
expectType<TypeEqual<PgTypesInput['day'], PgTypesInsert['day']>>(true);
expectType<TypeEqual<PgTypesInput['dayObj'], PgTypesInsert['dayObj']>>(true);
expectType<TypeEqual<PgTypesInput['vcEnum'], PgTypesInsert['vcEnum']>>(true);
expectType<TypeEqual<PgTypesOutput['qty'], PgTypesSelect['qty']>>(true);
expectType<TypeEqual<PgTypesOutput['dayObj'], PgTypesSelect['dayObj']>>(true);
expectType<TypeEqual<PgTypesOutput['moods'], PgTypesSelect['moods']>>(true);

declare const pgQty: string;
// @ts-expect-error numeric number 模式不能是字符串
const badPgQty: PgTypesInput['qty'] = pgQty;
void badPgQty;
declare const pgDay: Date;
// @ts-expect-error date 默认 string 模式不能是 Date
const badPgDay: PgTypesInput['day'] = pgDay;
void badPgDay;
declare const pgMood: 'nope';
// @ts-expect-error 对象枚举不能接受其它值
const badPgMood: PgTypesInput['mood'] = pgMood;
void badPgMood;
declare const pgUid: number;
// @ts-expect-error uuid 列不能是数字
const badPgUid: PgTypesInput['uid'] = pgUid;
void badPgUid;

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
  role: mysqlEnum('role', { A: 'a', B: 'b' } as const).notNull(),
});
const mysqlTypesInput = drizzleInput(mysqlTypes);
const mysqlTypesOutput = drizzleOutput(mysqlTypes);
type MysqlTypesInput = Validator.Infer<typeof mysqlTypesInput>;
type MysqlTypesOutput = Validator.Infer<typeof mysqlTypesOutput>;
type MysqlTypesInsert = InferInsertModel<typeof mysqlTypes>;
type MysqlTypesSelect = InferSelectModel<typeof mysqlTypes>;

expectType<TypeEqual<MysqlTypesInput['tiny'], number>>(true);
expectType<TypeEqual<MysqlTypesInput['small'], number>>(true);
expectType<TypeEqual<MysqlTypesInput['medium'], number>>(true);
expectType<TypeEqual<MysqlTypesInput['serial'], number | undefined>>(true);
expectType<TypeEqual<MysqlTypesInput['big53'], number>>(true);
expectType<TypeEqual<MysqlTypesInput['big64'], bigint>>(true);
expectType<TypeEqual<MysqlTypesInput['flo'], number>>(true);
expectType<TypeEqual<MysqlTypesInput['dbl'], number>>(true);
expectType<TypeEqual<MysqlTypesInput['real'], number>>(true);
expectType<TypeEqual<MysqlTypesInput['deci'], string>>(true);
expectType<TypeEqual<MysqlTypesInput['deciNum'], number>>(true);
expectType<TypeEqual<MysqlTypesInput['deciBig'], bigint>>(true);
expectType<TypeEqual<MysqlTypesInput['ch'], string>>(true);
expectType<TypeEqual<MysqlTypesInput['txt'], string>>(true);
expectType<TypeEqual<MysqlTypesInput['txtEnum'], 'p' | 'q'>>(true);
expectType<TypeEqual<MysqlTypesInput['roleVc'], 'a' | 'b'>>(true);
expectType<TypeEqual<MysqlTypesInput['bin'], string>>(true);
expectType<TypeEqual<MysqlTypesInput['vbin'], string>>(true);
expectType<TypeEqual<MysqlTypesInput['meta'], unknown[] | { [K: string]: unknown }>>(
  true,
);
expectType<TypeEqual<MysqlTypesInput['day'], Date>>(true);
expectType<TypeEqual<MysqlTypesInput['dayStr'], string>>(true);
expectType<TypeEqual<MysqlTypesInput['dt'], Date>>(true);
expectType<TypeEqual<MysqlTypesInput['dtStr'], string>>(true);
expectType<TypeEqual<MysqlTypesInput['ts'], Date>>(true);
expectType<TypeEqual<MysqlTypesInput['tsStr'], string>>(true);
expectType<TypeEqual<MysqlTypesInput['tm'], string>>(true);
expectType<TypeEqual<MysqlTypesInput['yr'], number>>(true);
expectType<TypeEqual<MysqlTypesInput['active'], boolean>>(true);
expectType<TypeEqual<MysqlTypesInput['role'], 'a' | 'b'>>(true);
expectType<TypeEqual<MysqlTypesOutput['serial'], number>>(true);
expectType<TypeEqual<MysqlTypesInput['deciNum'], MysqlTypesInsert['deciNum']>>(true);
expectType<TypeEqual<MysqlTypesInput['day'], MysqlTypesInsert['day']>>(true);
expectType<TypeEqual<MysqlTypesInput['role'], MysqlTypesInsert['role']>>(true);
expectType<TypeEqual<MysqlTypesOutput['deciBig'], MysqlTypesSelect['deciBig']>>(true);
expectType<TypeEqual<MysqlTypesOutput['dayStr'], MysqlTypesSelect['dayStr']>>(true);

declare const mysqlDeci: number;
// @ts-expect-error decimal 默认 string 模式不能是 number
const badMysqlDeci: MysqlTypesInput['deci'] = mysqlDeci;
void badMysqlDeci;
declare const mysqlDay: string;
// @ts-expect-error mysql date 默认 Date 模式不能是 string
const badMysqlDay: MysqlTypesInput['day'] = mysqlDay;
void badMysqlDay;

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
const sqliteTypesInput = drizzleInput(sqliteTypes);
const sqliteTypesOutput = drizzleOutput(sqliteTypes);
type SqliteTypesInput = Validator.Infer<typeof sqliteTypesInput>;
type SqliteTypesOutput = Validator.Infer<typeof sqliteTypesOutput>;
type SqliteTypesInsert = InferInsertModel<typeof sqliteTypes>;
type SqliteTypesSelect = InferSelectModel<typeof sqliteTypes>;

expectType<TypeEqual<SqliteTypesInput['n'], number>>(true);
expectType<TypeEqual<SqliteTypesInput['r'], number>>(true);
expectType<TypeEqual<SqliteTypesInput['name'], string>>(true);
expectType<TypeEqual<SqliteTypesInput['role'], 'x' | 'y'>>(true);
expectType<TypeEqual<SqliteTypesInput['metaText'], unknown[] | { [K: string]: unknown }>>(
  true,
);
expectType<TypeEqual<SqliteTypesInput['active'], boolean>>(true);
expectType<TypeEqual<SqliteTypesInput['num'], string>>(true);
expectType<TypeEqual<SqliteTypesInput['numNum'], number>>(true);
expectType<TypeEqual<SqliteTypesInput['numBig'], bigint>>(true);
expectType<TypeEqual<SqliteTypesInput['blobJson'], unknown[] | { [K: string]: unknown }>>(
  true,
);
expectType<TypeEqual<SqliteTypesInput['blobBuf'], Buffer>>(true);
expectType<TypeEqual<SqliteTypesInput['blobBig'], bigint>>(true);
expectType<TypeEqual<SqliteTypesInput['ts'], Date>>(true);
expectType<TypeEqual<SqliteTypesInput['tsMs'], Date>>(true);
expectType<TypeEqual<SqliteTypesInput['numNum'], SqliteTypesInsert['numNum']>>(true);
expectType<TypeEqual<SqliteTypesInput['blobBuf'], SqliteTypesInsert['blobBuf']>>(true);
expectType<TypeEqual<SqliteTypesOutput['blobBig'], SqliteTypesSelect['blobBig']>>(true);
expectType<TypeEqual<SqliteTypesOutput['tsMs'], SqliteTypesSelect['tsMs']>>(true);

// 默认 blob() 运行时是 buffer；纠正 drizzle 误标的 json 后，input/output 都按 Buffer
expectType<TypeEqual<SqliteTypesInput['blobDefault'], Buffer>>(true);
expectType<TypeEqual<SqliteTypesOutput['blobDefault'], Buffer>>(true);
expectType<TypeEqual<SqliteTypesInsert['blobDefault'], Buffer>>(true);
expectType<TypeEqual<SqliteTypesSelect['blobDefault'], Buffer>>(true);
expectType<TypeEqual<SqliteTypesInput['blobDefault'], SqliteTypesInput['blobBuf']>>(true);

declare const sqliteNum: number;
// @ts-expect-error numeric 默认 string 模式不能是 number
const badSqliteNum: SqliteTypesInput['num'] = sqliteNum;
void badSqliteNum;
declare const sqliteBlob: string;
// @ts-expect-error blob buffer 模式不能是 string
const badSqliteBlob: SqliteTypesInput['blobBuf'] = sqliteBlob;
void badSqliteBlob;
declare const sqliteBlobDefaultBuf: Buffer;
const okSqliteBlobDefault: SqliteTypesInput['blobDefault'] = sqliteBlobDefaultBuf;
void okSqliteBlobDefault;
declare const sqliteBlobDefaultObj: { a: number };
// @ts-expect-error 默认 blob 运行时是 buffer，不能是 json 对象
const badSqliteBlobDefault: SqliteTypesInput['blobDefault'] = sqliteBlobDefaultObj;
void badSqliteBlobDefault;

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
const ssTypesInput = drizzleInput(ssTypes);
const ssTypesOutput = drizzleOutput(ssTypes);
type SsTypesInput = Validator.Infer<typeof ssTypesInput>;
type SsTypesOutput = Validator.Infer<typeof ssTypesOutput>;
type SsTypesInsert = InferInsertModel<typeof ssTypes>;
type SsTypesSelect = InferSelectModel<typeof ssTypes>;

expectType<TypeEqual<SsTypesInput['tiny'], number>>(true);
expectType<TypeEqual<SsTypesInput['small'], number>>(true);
expectType<TypeEqual<SsTypesInput['medium'], number>>(true);
expectType<TypeEqual<SsTypesInput['serial'], number | undefined>>(true);
expectType<TypeEqual<SsTypesInput['n'], number>>(true);
expectType<TypeEqual<SsTypesInput['big53'], number>>(true);
expectType<TypeEqual<SsTypesInput['big64'], bigint>>(true);
expectType<TypeEqual<SsTypesInput['flo'], number>>(true);
expectType<TypeEqual<SsTypesInput['dbl'], number>>(true);
expectType<TypeEqual<SsTypesInput['real'], number>>(true);
expectType<TypeEqual<SsTypesInput['yr'], number>>(true);
expectType<TypeEqual<SsTypesInput['deci'], string>>(true);
expectType<TypeEqual<SsTypesInput['deciNum'], number>>(true);
expectType<TypeEqual<SsTypesInput['deciBig'], bigint>>(true);
expectType<TypeEqual<SsTypesInput['ch'], string>>(true);
expectType<TypeEqual<SsTypesInput['vc'], string>>(true);
expectType<TypeEqual<SsTypesInput['txt'], string>>(true);
expectType<TypeEqual<SsTypesInput['bin'], string>>(true);
expectType<TypeEqual<SsTypesInput['vbin'], string>>(true);
expectType<TypeEqual<SsTypesInput['meta'], unknown[] | { [K: string]: unknown }>>(true);
expectType<TypeEqual<SsTypesInput['day'], Date>>(true);
expectType<TypeEqual<SsTypesInput['dayStr'], string>>(true);
expectType<TypeEqual<SsTypesInput['dt'], Date>>(true);
expectType<TypeEqual<SsTypesInput['dtStr'], string>>(true);
expectType<TypeEqual<SsTypesInput['ts'], Date>>(true);
expectType<TypeEqual<SsTypesInput['tsStr'], string>>(true);
expectType<TypeEqual<SsTypesInput['tm'], string>>(true);
expectType<TypeEqual<SsTypesInput['active'], boolean>>(true);
expectType<TypeEqual<SsTypesInput['vec'], number[]>>(true);
expectType<TypeEqual<SsTypesInput['role'], 'a' | 'b'>>(true);
expectType<TypeEqual<SsTypesOutput['serial'], number>>(true);
expectType<TypeEqual<SsTypesInput['vec'], SsTypesInsert['vec']>>(true);
expectType<TypeEqual<SsTypesInput['deciNum'], SsTypesInsert['deciNum']>>(true);
expectType<TypeEqual<SsTypesOutput['role'], SsTypesSelect['role']>>(true);

const ssRoleRule = drizzleEnum(singlestoreEnum(['a', 'b']));
expectType<TypeEqual<Validator.Infer<typeof ssRoleRule>, 'a' | 'b'>>(true);

declare const ssVec: string;
// @ts-expect-error vector 不能是 string
const badSsVec: SsTypesInput['vec'] = ssVec;
void badSsVec;
declare const ssRole: 'z';
// @ts-expect-error 枚举不能接受其它值
const badSsRole: SsTypesInput['role'] = ssRole;
void badSsRole;

const custom = customType({ dataType: () => 'text' });
const customTyped = customType<{ data: 'on' | 'off' }>({ dataType: () => 'text' });

const flags = pgTable('flags', {
  required: text('required').notNull(),
  optional: text('optional'),
  defaulted: text('defaulted').notNull().default('x'),
  nullableDefault: text('nullable_default').default('x'),
  both: text('both').default('x'),
  always: integer('always').generatedAlwaysAs(sql`1`),
  ident: integer('ident').generatedAlwaysAsIdentity(),
  bydef: integer('bydef').generatedByDefaultAsIdentity(),
  flag: boolean('flag').notNull(),
  score: real('score').notNull(),
  created: timestamp('created').notNull(),
  createdStr: timestamp('created_str', { mode: 'string' }).notNull(),
  createdTz: timestamp('created_tz', { withTimezone: true, mode: 'string' }),
  ch: char('ch').notNull(),
  extra: custom('extra'),
  typed: customTyped('typed').notNull(),
  ln: line('ln', { mode: 'abc' }).notNull(),
  geo: geometry('geo', { type: 'point' }).notNull(),
  geoxy: geometry('geoxy', { type: 'point', mode: 'xy' }).notNull(),
  half: halfvec('half', { dimensions: 2 }).notNull(),
  tags: text('tags').array(2),
});
const flagsInput = drizzleInput(flags);
const flagsOutput = drizzleOutput(flags);
type FlagsInput = Validator.Infer<typeof flagsInput>;
type FlagsOutput = Validator.Infer<typeof flagsOutput>;
type FlagsInsert = InferInsertModel<typeof flags>;
type FlagsSelect = InferSelectModel<typeof flags>;

expectType<TypeEqual<typeof flagsInput, DrizzleInputSchema<typeof flags>>>(true);
expectType<TypeEqual<typeof flagsOutput, DrizzleOutputSchema<typeof flags>>>(true);
expectType<
  TypeEqual<typeof flagsInput, ValidatorSchema<DrizzleInputShape<typeof flags>>>
>(true);
expectType<
  TypeEqual<typeof flagsOutput, ValidatorSchema<DrizzleOutputShape<typeof flags>>>
>(true);
expectType<
  TypeEqual<FlagsInput, Validator.Infer<ValidatorSchema<DrizzleInputShape<typeof flags>>>>
>(true);
expectType<
  TypeEqual<
    FlagsOutput,
    Validator.Infer<ValidatorSchema<DrizzleOutputShape<typeof flags>>>
  >
>(true);

expectType<TypeEqual<FlagsInput['required'], string>>(true);
expectType<TypeEqual<FlagsInput['optional'], string | null | undefined>>(true);
expectType<TypeEqual<FlagsInput['defaulted'], string | undefined>>(true);
expectType<TypeEqual<FlagsInput['nullableDefault'], string | null | undefined>>(true);
expectType<TypeEqual<FlagsInput['both'], string | null | undefined>>(true);
expectType<TypeEqual<'always' extends keyof FlagsInput ? true : false, false>>(true);
expectType<TypeEqual<'ident' extends keyof FlagsInput ? true : false, false>>(true);
expectType<TypeEqual<FlagsInput['bydef'], number | undefined>>(true);
expectType<TypeEqual<FlagsInput['flag'], boolean>>(true);
expectType<TypeEqual<FlagsInput['score'], number>>(true);
expectType<TypeEqual<FlagsInput['created'], Date>>(true);
expectType<TypeEqual<FlagsInput['createdStr'], string>>(true);
expectType<TypeEqual<FlagsInput['createdTz'], string | null | undefined>>(true);
expectType<TypeEqual<FlagsInput['ch'], string>>(true);
expectType<TypeEqual<FlagsInput['extra'], unknown | null | undefined>>(true);
expectType<TypeEqual<FlagsInput['typed'], 'on' | 'off'>>(true);
expectType<TypeEqual<FlagsInput['ln'], { a: number; b: number; c: number }>>(true);
expectType<TypeEqual<FlagsInput['geo'], [number, number]>>(true);
expectType<TypeEqual<FlagsInput['geoxy'], { x: number; y: number }>>(true);
expectType<TypeEqual<FlagsInput['half'], number[]>>(true);
expectType<TypeEqual<FlagsInput['tags'], string[] | null | undefined>>(true);

expectType<TypeEqual<FlagsOutput['required'], string>>(true);
expectType<TypeEqual<FlagsOutput['optional'], string | null>>(true);
expectType<TypeEqual<FlagsOutput['defaulted'], string>>(true);
expectType<TypeEqual<FlagsOutput['nullableDefault'], string | null>>(true);
expectType<TypeEqual<FlagsOutput['always'], number | null>>(true);
expectType<TypeEqual<FlagsOutput['ident'], number>>(true);
expectType<TypeEqual<FlagsOutput['createdTz'], string | null>>(true);
expectType<TypeEqual<FlagsOutput['extra'], unknown | null>>(true);
expectType<TypeEqual<FlagsOutput['typed'], 'on' | 'off'>>(true);
expectType<TypeEqual<'optional' extends keyof FlagsOutput ? true : false, true>>(true);
expectType<TypeEqual<undefined extends FlagsOutput['optional'] ? true : false, false>>(
  true,
);

expectType<TypeEqual<FlagsInput['required'], FlagsInsert['required']>>(true);
expectType<TypeEqual<FlagsInput['optional'], FlagsInsert['optional']>>(true);
expectType<TypeEqual<FlagsInput['defaulted'], FlagsInsert['defaulted']>>(true);
expectType<TypeEqual<FlagsInput['flag'], FlagsInsert['flag']>>(true);
expectType<TypeEqual<FlagsInput['created'], FlagsInsert['created']>>(true);
expectType<TypeEqual<FlagsInput['createdStr'], FlagsInsert['createdStr']>>(true);
expectType<TypeEqual<FlagsInput['ln'], FlagsInsert['ln']>>(true);
expectType<TypeEqual<FlagsInput['geo'], FlagsInsert['geo']>>(true);
expectType<TypeEqual<FlagsInput['half'], FlagsInsert['half']>>(true);
expectType<TypeEqual<FlagsInput['extra'], FlagsInsert['extra']>>(true);
expectType<TypeEqual<FlagsInput['typed'], FlagsInsert['typed']>>(true);
expectType<TypeEqual<FlagsOutput['optional'], FlagsSelect['optional']>>(true);
expectType<TypeEqual<FlagsOutput['always'], FlagsSelect['always']>>(true);
expectType<TypeEqual<FlagsOutput['createdTz'], FlagsSelect['createdTz']>>(true);

declare const maybeRequired: string | undefined;
// @ts-expect-error 必填列不能省略成 undefined
const badRequired: FlagsInput['required'] = maybeRequired;
void badRequired;
declare const outputOptional: string | undefined;
// @ts-expect-error output 可空列是 null，不是 optional undefined
const badOutputOptional: FlagsOutput['optional'] = outputOptional;
void badOutputOptional;
declare const badHalf: string;
// @ts-expect-error halfvec 不能是 string
const badHalfValue: FlagsInput['half'] = badHalf;
void badHalfValue;
declare const badGeo: { x: number; y: number };
// @ts-expect-error geometry 默认 tuple 模式不能是对象
const badGeoValue: FlagsInput['geo'] = badGeo;
void badGeoValue;
declare const badLine: [number, number, number];
// @ts-expect-error line abc 模式不能是 tuple
const badLineValue: FlagsInput['ln'] = badLine;
void badLineValue;
declare const badTyped: string;
// @ts-expect-error 带 data 的 custom 列不能接受其它字符串
const badTypedValue: FlagsInput['typed'] = badTyped;
void badTypedValue;

const labeled = pgView('labeled_types').as((qb) =>
  qb
    .select({
      id: users.id,
      nick: users.nick,
      label: sql<string>`'x'`.as('label'),
      raw: sql`'x'`.as('raw'),
    })
    .from(users),
);
const labeledOut = drizzleOutput(labeled);
type LabeledOut = Validator.Infer<typeof labeledOut>;
expectType<TypeEqual<typeof labeledOut, DrizzleOutputSchema<typeof labeled>>>(true);
expectType<
  TypeEqual<
    LabeledOut,
    Validator.Infer<ValidatorSchema<DrizzleViewOutputShape<typeof labeled>>>
  >
>(true);
expectType<TypeEqual<LabeledOut['id'], number>>(true);
expectType<TypeEqual<LabeledOut['nick'], string | null>>(true);
expectType<TypeEqual<LabeledOut['label'], string>>(true);
expectType<TypeEqual<LabeledOut['raw'], unknown>>(true);
expectType<TypeEqual<undefined extends LabeledOut['nick'] ? true : false, false>>(true);

declare const labeledNickUndef: undefined;
// @ts-expect-error 视图 output 字段必填，可空也要显式给 null
const badLabeledNick: LabeledOut['nick'] = labeledNickUndef;
void badLabeledNick;
declare const labeledLabel: number;
// @ts-expect-error 视图计算列保留 sql 标注的 string
const badLabeledLabel: LabeledOut['label'] = labeledLabel;
void badLabeledLabel;

const empty = pgTable('empty_types', {});
const emptyInput = drizzleInput(empty);
const emptyOutput = drizzleOutput(empty);
expectType<TypeEqual<Validator.Infer<typeof emptyInput>, {}>>(true);
expectType<TypeEqual<Validator.Infer<typeof emptyOutput>, {}>>(true);
expectType<TypeEqual<Validator.Infer<typeof emptyInput>, InferInsertModel<typeof empty>>>(
  true,
);

const mysqlIds = mysqlTable('mysql_ids', {
  id: mysqlSerial('id'),
  name: mysqlVarchar('name', { length: 4 }).notNull(),
});
const mysqlIdsInput = drizzleInput(mysqlIds);
type MysqlIdsInput = Validator.Infer<typeof mysqlIdsInput>;
expectType<TypeEqual<MysqlIdsInput['id'], number | undefined>>(true);
expectType<TypeEqual<MysqlIdsInput['id'], InferInsertModel<typeof mysqlIds>['id']>>(true);
expectType<TypeEqual<MysqlIdsInput['name'], string>>(true);

const sqliteIds = sqliteTable('sqlite_ids', {
  id: sqliteInteger('id').primaryKey({ autoIncrement: true }),
  name: sqliteText('name').notNull(),
});
const sqliteIdsInput = drizzleInput(sqliteIds);
type SqliteIdsInput = Validator.Infer<typeof sqliteIdsInput>;
expectType<TypeEqual<SqliteIdsInput['id'], number | undefined>>(true);
expectType<TypeEqual<SqliteIdsInput['name'], string>>(true);

const moodRuleFromIndex = drizzleEnum(mood);
expectType<TypeEqual<typeof moodRuleFromIndex, EnumValidator<'sad' | 'ok'>>>(true);
expectType<TypeEqual<Validator.Infer<typeof moodRuleFromIndex>, 'sad' | 'ok'>>(true);

// @ts-expect-error drizzleInput 不能传入视图
drizzleInput(labeled);
// @ts-expect-error drizzleOutput 不能省略参数
drizzleOutput();
// @ts-expect-error drizzleEnum 不能省略参数
drizzleEnum();
// @ts-expect-error drizzleInput 不能传入字符串
drizzleInput('users');
// @ts-expect-error drizzleOutput 不能传入普通对象
drizzleOutput({ id: 1 });
// @ts-expect-error drizzleEnum 不能传入数字
drizzleEnum(1);

// shape 必须直接露出校验器，而不是停在表别名或 unknown Item
{
  type InputShape = DrizzleInputShape<typeof flags>;
  type OutputShape = DrizzleOutputShape<typeof flags>;
  type ViewShape = DrizzleViewOutputShape<typeof labeled>;

  expectType<
    TypeEqual<typeof labeledOut, ValidatorSchema<DrizzleViewOutputShape<typeof labeled>>>
  >(true);

  expectType<TypeEqual<InputShape['required'], StringValidator<string>>>(true);
  expectType<
    TypeEqual<
      InputShape['optional'],
      StringValidator<string | null | Validator.TOptional>
    >
  >(true);
  expectType<
    TypeEqual<InputShape['defaulted'], StringValidator<string | Validator.TOptional>>
  >(true);
  expectType<TypeEqual<InputShape['flag'], BooleanValidator<boolean>>>(true);
  expectType<TypeEqual<InputShape['score'], NumberValidator<number>>>(true);
  expectType<TypeEqual<InputShape['created'], DateValidator<Date>>>(true);
  expectType<
    TypeEqual<InputShape['tags'], ArrayValidator<string[] | null | Validator.TOptional>>
  >(true);
  expectType<TypeEqual<InputShape['geo'], TupleValidator<[number, number]>>>(true);
  expectType<
    TypeEqual<InputShape['ln'], ObjectValidator<{ a: number; b: number; c: number }>>
  >(true);
  expectType<TypeEqual<InputShape['geoxy'], ObjectValidator<{ x: number; y: number }>>>(
    true,
  );
  expectType<TypeEqual<InputShape['half'], ArrayValidator<number[]>>>(true);

  expectType<TypeEqual<OutputShape['required'], StringValidator<string>>>(true);
  expectType<TypeEqual<OutputShape['optional'], StringValidator<string | null>>>(true);
  expectType<TypeEqual<OutputShape['always'], IntValidator<number | null>>>(true);

  expectType<TypeEqual<ViewShape['id'], IntValidator<number>>>(true);
  expectType<TypeEqual<ViewShape['nick'], StringValidator<string | null>>>(true);
  expectType<TypeEqual<ViewShape['label'], AnyValidator<string>>>(true);
}

{
  type UserInputShape = DrizzleInputShape<typeof users>;
  type UserOutputShape = DrizzleOutputShape<typeof users>;
  type PgInputShape = DrizzleInputShape<typeof pgTypes>;

  expectType<TypeEqual<UserInputShape['id'], IntValidator<number | Validator.TOptional>>>(
    true,
  );
  expectType<TypeEqual<UserInputShape['name'], StringValidator<string>>>(true);
  expectType<
    TypeEqual<
      UserInputShape['mood'],
      EnumValidator<'sad' | 'ok' | null | Validator.TOptional>
    >
  >(true);
  expectType<
    TypeEqual<
      UserInputShape['meta'],
      AnyOfValidator<unknown[] | { [K: string]: unknown } | null | Validator.TOptional>
    >
  >(true);
  expectType<
    TypeEqual<
      UserInputShape['tags'],
      ArrayValidator<string[] | null | Validator.TOptional>
    >
  >(true);
  expectType<TypeEqual<UserOutputShape['id'], IntValidator<number>>>(true);
  expectType<TypeEqual<UserOutputShape['nick'], StringValidator<string | null>>>(true);
  expectType<TypeEqual<PgInputShape['uid'], UuidValidator<string>>>(true);
  expectType<TypeEqual<PgInputShape['uids'], ArrayValidator<string[]>>>(true);
  expectType<TypeEqual<PgInputShape['small'], IntValidator<number>>>(true);
  expectType<TypeEqual<PgInputShape['metas'], ArrayValidator<unknown[]>>>(true);
  expectType<TypeEqual<PgInputShape['moods'], ArrayValidator<('sad' | 'ok')[]>>>(true);
}
