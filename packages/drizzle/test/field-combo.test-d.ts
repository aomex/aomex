import type { InferInsertModel, InferSelectModel } from 'drizzle-orm';
import { rule, type Validator } from '@aomex/common';
import { expectType, type TypeEqual } from 'ts-expect';
import {
  drizzleInput,
  drizzleOutput,
  type DrizzleInputShape,
  type DrizzleOutputShape,
} from '../src/index';
import { mysqlField, mysqlTable } from '../src/mysql';
import { pgField, pgTable } from '../src/pg';
import { singlestoreField, singlestoreTable } from '../src/singlestore';
import { sqliteField, sqliteTable } from '../src/sqlite';
import type {
  ArrayValidator,
  EmailValidator,
  EnumValidator,
  HashValidator,
  IpValidator,
  ObjectValidator,
  UlidValidator,
  UrlValidator,
} from '@aomex/common';

const details = rule.object({
  a: rule.int(),
});
const role = { Admin: 'admin', User: 'user' } as const;

const namedMysqlVarchar = mysqlField.varchar('title', { length: 16 });
expectType<TypeEqual<(typeof namedMysqlVarchar)['_']['name'], 'title'>>(true);
const unnamedMysqlVarchar = mysqlField.varchar({ length: 16 });
expectType<TypeEqual<(typeof unnamedMysqlVarchar)['_']['name'], ''>>(true);
const namedSsVarchar = singlestoreField.varchar('title', { length: 8 });
expectType<TypeEqual<(typeof namedSsVarchar)['_']['name'], 'title'>>(true);
const unnamedSsVarchar = singlestoreField.varchar({ length: 8 });
expectType<TypeEqual<(typeof unnamedSsVarchar)['_']['name'], ''>>(true);
const namedMysqlVarbinary = mysqlField.varbinary('raw', { length: 8 });
expectType<TypeEqual<(typeof namedMysqlVarbinary)['_']['name'], 'raw'>>(true);
const unnamedMysqlVarbinary = mysqlField.varbinary({ length: 8 });
expectType<TypeEqual<(typeof unnamedMysqlVarbinary)['_']['name'], ''>>(true);
const namedSsVarbinary = singlestoreField.varbinary('raw', { length: 8 });
expectType<TypeEqual<(typeof namedSsVarbinary)['_']['name'], 'raw'>>(true);

const pgVarchar = pgField.varchar('email');
expectType<TypeEqual<(typeof pgVarchar)['_']['name'], 'email'>>(true);
const pgChar = pgField.char('code', { length: 2 });
expectType<TypeEqual<(typeof pgChar)['_']['name'], 'code'>>(true);
const mysqlChar = mysqlField.char('code');
expectType<TypeEqual<(typeof mysqlChar)['_']['name'], 'code'>>(true);
const sqliteText = sqliteField.text('body');
expectType<TypeEqual<(typeof sqliteText)['_']['name'], 'body'>>(true);
const sqliteNumeric = sqliteField.numeric('amount');
expectType<TypeEqual<(typeof sqliteNumeric)['_']['name'], 'amount'>>(true);

// @ts-expect-error mysql varchar 必须带 length 配置
mysqlField.varchar('title');
// @ts-expect-error mysql varchar 不能省略配置
mysqlField.varchar();
// @ts-expect-error singlestore varchar 必须带 length 配置
singlestoreField.varchar('title');
// @ts-expect-error singlestore varchar 不能省略配置
singlestoreField.varchar();
// @ts-expect-error mysql varbinary 必须带 length 配置
mysqlField.varbinary('raw');
// @ts-expect-error singlestore varbinary 必须带 length 配置
singlestoreField.varbinary('raw');
// @ts-expect-error mysql bigint 必须带 mode 配置
mysqlField.bigint('id');
// @ts-expect-error pg bigint 必须带 mode 配置
pgField.bigint('id');
// @ts-expect-error pg vector 必须带 dimensions
pgField.vector('vec');

pgField.text('email').shape('email');
pgField.varchar('email').shape('email');
pgField.varchar('email', { length: 32 }).shape('url');
pgField.char('code').shape('ulid');
pgField.char('code', { length: 2 }).enum(['on', 'off']);
pgField.text('role').enum(role);
pgField.integer('qty').enum([1, 2, 3]);
pgField.smallint('qty').enum([1, 2]);
pgField.real('score').enum([1.5, 2.5]);
pgField.doublePrecision('score').enum([1, 2]);
pgField.numeric('amount', { mode: 'number' }).enum([1, 2]);
pgField.serial('id').enum([1, 2]);
pgField.json().struct(details);
pgField.jsonb().struct(details);
pgField.json().array().struct(rule.array(details));
pgField.jsonb().array().struct(rule.array(details));
pgField.text('tags').array().shape('email');
pgField.varchar('tags').array().enum(['on', 'off']);
pgField.char('codes').array().shape('ulid');
pgField.integer('codes').array().enum([1, 2]);
pgField.integer('codes').array(2).enum([1, 2]);
pgField.text('email').shape('email').array();
pgField.text('role').enum(['on', 'off']).array();
pgField.integer('qty').enum([1, 2]).array();
pgField.json().struct(details).array();
pgField.text('role').enum(['on', 'off']).array().array();
pgField.text('email').shape('email').array().array();
pgField.text('tags').array().enum(['on', 'off']).array();
pgField.text('emails').array().shape('email').array();
pgField.text('nested_role').array().array().enum(['on', 'off']);
pgField.text('nested_email').array().array().shape('email');
pgField.integer('codes').array().array().enum([1, 2]);
pgField.json().struct(details).array().array();
pgField
  .json()
  .array()
  .array()
  .struct(rule.array(rule.array(details)));
pgField
  .jsonb()
  .array()
  .array()
  .struct(rule.array(rule.array(details)));
pgField.text('email').notNull().shape('email').default('neo@example.com');
pgField.text('role').enum(['on', 'off']).notNull().default('on');
pgField.json().struct(details).notNull().default({ a: 0 });
pgField.text('role').notNull().enum(['on', 'off']);
pgField.json().default({ a: 0 }).struct(details);

mysqlField.text('email').shape('email');
mysqlField.varchar('email', { length: 32 }).shape('email');
mysqlField.char('code', { length: 2 }).enum(['Y', 'N']);
mysqlField.tinytext('email').shape('email');
mysqlField.mediumtext('homepage').shape('url');
mysqlField.longtext('uid').shape('ulid');
mysqlField.int('qty').enum([1, 2, 3]);
mysqlField.tinyint('qty').enum([0, 1]);
mysqlField.smallint('qty').enum([1, 2]);
mysqlField.mediumint('qty').enum([1, 2]);
mysqlField.float('score').enum([1, 2]);
mysqlField.double('score').enum([1, 2]);
mysqlField.real('score').enum([1, 2]);
mysqlField.year('year').enum([2024, 2025]);
mysqlField.decimal('amount', { mode: 'number' }).enum([1, 2]);
mysqlField.bigint('id', { mode: 'number' }).enum([1, 2]);
mysqlField.json().struct(details);
mysqlField.text('role').enum(role).notNull().default('admin');

sqliteField.text('email').shape('email');
sqliteField.text('role').enum(['on', 'off']);
sqliteField.text('email', { length: 32 }).shape('email');
sqliteField.integer('qty').enum([1, 2, 3]);
sqliteField.int('qty').enum([1, 2]);
sqliteField.real('score').enum([1, 2]);
sqliteField.numeric('amount', { mode: 'number' }).enum([1, 2]);
sqliteField.text({ mode: 'json' }).struct(details);
sqliteField.text('meta', { mode: 'json' }).struct(details);
sqliteField.blob({ mode: 'json' }).struct(details);
sqliteField.blob('meta', { mode: 'json' }).struct(details);

singlestoreField.text('email').shape('email');
singlestoreField.varchar('email', { length: 32 }).shape('url');
singlestoreField.char('code').enum(['Y', 'N']);
singlestoreField.tinytext('uid').shape('ulid');
singlestoreField.mediumtext('ip').shape('ip', 'v4');
singlestoreField.longtext('digest').shape('hash', 'sha256');
singlestoreField.int('qty').enum([1, 2]);
singlestoreField.year('year').enum([2024, 2025]);
singlestoreField.decimal('amount', { mode: 'number' }).enum([1, 2]);
singlestoreField.bigint('id', { mode: 'number' }).enum([1, 2]);
singlestoreField.json().struct(details);
singlestoreField.json('meta').struct(details).notNull();

const hiddenMysql = mysqlField.varchar('email', { length: 32 }).shape('email').notNull();
const hiddenSqlite = sqliteField.text('role').enum(['on', 'off']).notNull();
const hiddenSs = singlestoreField.json('meta').struct(details).notNull();
const hiddenArray = pgField.text('tags').array().enum(['on', 'off']).notNull();
expectType<TypeEqual<'$type' extends keyof typeof hiddenMysql ? true : false, false>>(
  true,
);
expectType<TypeEqual<'$type' extends keyof typeof hiddenSqlite ? true : false, false>>(
  true,
);
expectType<TypeEqual<'$type' extends keyof typeof hiddenSs ? true : false, false>>(true);
expectType<TypeEqual<'$type' extends keyof typeof hiddenArray ? true : false, false>>(
  true,
);
expectType<TypeEqual<'shape' extends keyof typeof hiddenMysql ? true : false, false>>(
  true,
);
expectType<TypeEqual<'enum' extends keyof typeof hiddenMysql ? true : false, false>>(
  true,
);
expectType<TypeEqual<'enum' extends keyof typeof hiddenSqlite ? true : false, false>>(
  true,
);
expectType<TypeEqual<'shape' extends keyof typeof hiddenSqlite ? true : false, false>>(
  true,
);
expectType<TypeEqual<'struct' extends keyof typeof hiddenSs ? true : false, false>>(true);
expectType<TypeEqual<'enum' extends keyof typeof hiddenArray ? true : false, false>>(
  true,
);
expectType<
  TypeEqual<'enum' extends keyof ReturnType<typeof mysqlField.int> ? true : false, true>
>(true);
expectType<
  TypeEqual<
    'struct' extends keyof ReturnType<typeof sqliteField.blob> ? true : false,
    false
  >
>(true);
const sqliteJsonBlob = sqliteField.blob({ mode: 'json' });
expectType<TypeEqual<'struct' extends keyof typeof sqliteJsonBlob ? true : false, true>>(
  true,
);

// @ts-expect-error 隐藏后不能调用 $type
hiddenMysql.$type();
// @ts-expect-error sqlite 隐藏后不能调用 $type
hiddenSqlite.$type();
// @ts-expect-error 数组列隐藏后不能调用 $type
hiddenArray.$type();

// @ts-expect-error uuid 没有 shape
pgField.uuid('uid').shape('email');
// @ts-expect-error cidr 没有 shape
pgField.cidr('net').shape('ip', 'v4');
// @ts-expect-error inet 没有 shape
pgField.inet('addr').shape('ip', 'v4');
// @ts-expect-error macaddr 没有 enum
pgField.macaddr('mac').enum(['a', 'b']);
// @ts-expect-error boolean 没有 enum
pgField.boolean('flag').enum([0, 1]);
// @ts-expect-error timestamp 没有 enum
pgField.timestamp('created').enum(['on', 'off']);
// @ts-expect-error date 没有 enum
pgField.date('day').enum(['on', 'off']);
// @ts-expect-error bigint 没有 enum
pgField.bigint('id', { mode: 'bigint' }).enum([1, 2]);
// @ts-expect-error numeric 字符串模式没有 enum
pgField.numeric('amount').enum([1, 2]);
// @ts-expect-error numeric 字符串模式没有 shape
pgField.numeric('amount').shape('email');
// @ts-expect-error json 没有 shape
pgField.json().shape('email');
// @ts-expect-error jsonb 没有 enum
pgField.jsonb().enum(['on', 'off']);
// @ts-expect-error 原生 pg enum 没有 shape
pgField.pgEnum('mood', ['sad', 'ok'])().shape('email');
// @ts-expect-error 原生 pg enum 没有再挂 enum 扩展
pgField.pgEnum('mood', ['sad', 'ok'])().enum(['sad', 'ok']);
// @ts-expect-error mysql 原生 enum 没有 shape
mysqlField.mysqlEnum(['admin', 'user'])().shape('email');
// @ts-expect-error mysql decimal 字符串模式没有 shape
mysqlField.decimal('amount').shape('email');
// @ts-expect-error mysql bigint 64 没有 enum
mysqlField.bigint('id', { mode: 'bigint' }).enum([1, 2]);
// @ts-expect-error mysql binary 没有 shape
mysqlField.binary('raw').shape('email');
// @ts-expect-error sqlite 默认 blob 是 buffer，没有 struct
sqliteField.blob().struct(details);
// @ts-expect-error sqlite 具名默认 blob 是 buffer，没有 struct
sqliteField.blob('meta').struct(details);
// @ts-expect-error sqlite blob buffer 没有 struct
sqliteField.blob({ mode: 'buffer' }).struct(details);
// @ts-expect-error sqlite blob bigint 没有 struct
sqliteField.blob({ mode: 'bigint' }).struct(details);
// @ts-expect-error drizzle enum 字符串列不能再挂 shape
pgField.text('role', { enum: ['admin', 'user'] }).shape('email');
// @ts-expect-error drizzle enum 字符串列不能再挂 enum 扩展
pgField.text('role', { enum: ['admin', 'user'] }).enum(['admin', 'user']);
// @ts-expect-error drizzle enum varchar 不能再挂 shape
pgField.varchar('role', { enum: ['admin', 'user'], length: 16 }).shape('email');
// @ts-expect-error drizzle enum char 不能再挂 enum 扩展
pgField.char('code', { enum: ['Y', 'N'], length: 1 }).enum(['Y', 'N']);
pgField
  .text('roles', { enum: ['admin', 'user'] })
  .array()
  // @ts-expect-error drizzle enum 字符串数组不能再挂 shape
  .shape('email');
pgField
  .text('roles', { enum: ['admin', 'user'] })
  .array()
  .array()
  // @ts-expect-error drizzle enum 二维字符串数组不能再挂 shape
  .shape('email');
pgField
  .text('roles', { enum: ['admin', 'user'] })
  .array()
  .array()
  // @ts-expect-error drizzle enum 二维字符串数组不能再挂 enum 扩展
  .enum(['admin', 'user']);
// @ts-expect-error mysql drizzle enum text 不能再挂 shape
mysqlField.text('role', { enum: ['admin', 'user'] }).shape('email');
// @ts-expect-error sqlite drizzle enum text 不能再挂 enum 扩展
sqliteField.text('role', { enum: ['on', 'off'] }).enum(['on', 'off']);
// @ts-expect-error singlestore drizzle enum varchar 不能再挂 shape
singlestoreField.varchar('role', { enum: ['admin', 'user'], length: 16 }).shape('email');
// @ts-expect-error sqlite 普通 text 没有 struct
sqliteField.text().struct(details);
// @ts-expect-error sqlite json text 没有 shape
sqliteField.text({ mode: 'json' }).shape('email');
// @ts-expect-error sqlite json text 没有 enum
sqliteField.text({ mode: 'json' }).enum(['on', 'off']);
// @ts-expect-error sqlite integer boolean 没有 enum
sqliteField.integer({ mode: 'boolean' }).enum([0, 1]);
// @ts-expect-error sqlite integer timestamp 没有 enum
sqliteField.integer({ mode: 'timestamp' }).enum([1, 2]);
// @ts-expect-error sqlite numeric 字符串模式没有 enum
sqliteField.numeric('amount').enum([1, 2]);
// @ts-expect-error singlestore vector 没有 enum
singlestoreField.vector({ dimensions: 3 }).enum([1, 2]);
// @ts-expect-error singlestore 原生 enum 没有 shape
singlestoreField.singlestoreEnum(['admin', 'user'])().shape('email');

// @ts-expect-error vector 没有 enum
pgField.vector({ dimensions: 3 }).enum([1, 2]);
// @ts-expect-error halfvec 没有 enum
pgField.halfvec({ dimensions: 3 }).enum([1, 2]);
// @ts-expect-error sparsevec 没有 enum
pgField.sparsevec({ dimensions: 3 }).enum([1, 2]);
// @ts-expect-error bit 没有 enum
pgField.bit({ dimensions: 3 }).enum([0, 1]);
// @ts-expect-error point tuple 没有 enum
pgField.point().enum([1, 2]);
// @ts-expect-error geometry tuple 没有 enum
pgField.geometry().enum([1, 2]);
// @ts-expect-error line tuple 没有 enum
pgField.line().enum([1, 2]);
// @ts-expect-error vector 没有 shape
pgField.vector({ dimensions: 3 }).shape('email');
// @ts-expect-error point tuple 没有 shape
pgField.point().shape('email');
// @ts-expect-error vector 没有 struct
pgField.vector({ dimensions: 3 }).struct(details);
// @ts-expect-error point object 没有 struct
pgField.point({ mode: 'xy' }).struct(details);
// @ts-expect-error geometry object 没有 struct
pgField.geometry({ mode: 'xy' }).struct(details);
// @ts-expect-error line abc 没有 struct
pgField.line({ mode: 'abc' }).struct(details);
// @ts-expect-error json 数组不能挂元素对象以外的错误结构
pgField.json().array().struct(details);
// @ts-expect-error 字符串数组不能挂数字枚举
pgField.text('tags').array().enum([1, 2]);
// @ts-expect-error 数字数组不能挂字符串枚举
pgField.integer('codes').array().enum(['on', 'off']);
// @ts-expect-error 数字数组没有 shape
pgField.integer('codes').array().shape('email');
// @ts-expect-error 布尔数组没有 enum
pgField.boolean('flags').array().enum([0, 1]);
// @ts-expect-error uuid 数组没有 shape
pgField.uuid('uids').array().shape('email');
// @ts-expect-error json 数组没有 enum
pgField.json().array().enum(['on', 'off']);
// @ts-expect-error text 数组没有 struct
pgField.text('tags').array().struct(details);
// @ts-expect-error 二维数字数组没有 shape
pgField.integer('codes').array().array().shape('email');
// @ts-expect-error 二维布尔数组没有 enum
pgField.boolean('flags').array().array().enum([0, 1]);
// @ts-expect-error 二维 uuid 数组没有 shape
pgField.uuid('uids').array().array().shape('email');
// @ts-expect-error 二维 json 数组没有 enum
pgField.json().array().array().enum(['on', 'off']);
// @ts-expect-error 二维 text 数组没有 struct
pgField.text('tags').array().array().struct(details);
// @ts-expect-error 二维 json 数组结构必须匹配二维
pgField.json().array().array().struct(rule.array(details));

const customText = pgField.customType<{ data: string }>({
  dataType() {
    return 'text';
  },
});
// @ts-expect-error customType 不开放 shape
customText('body').shape('email');
// @ts-expect-error customType 不开放 enum
customText('body').enum(['a', 'b']);
// @ts-expect-error customType 不开放 struct
customText('body').struct(details);

// @ts-expect-error 已挂 shape 后不能再挂 enum
pgField.text('role').shape('email').enum(['on', 'off']);
// @ts-expect-error 已挂 enum 后不能再挂 shape
pgField.text('email').enum(['a', 'b']).shape('email');
// @ts-expect-error 已挂 shape 后不能再挂 shape
pgField.text('email').shape('email').shape('url');
// @ts-expect-error 已挂 enum 后不能再挂 enum
pgField.text('role').enum(['on', 'off']).enum(['yes', 'no']);
// @ts-expect-error notNull 之后仍不能再挂扩展
pgField.text('email').shape('email').notNull().enum(['a', 'b']);
// @ts-expect-error default 之后仍不能再挂扩展
pgField.text('role').enum(['on', 'off']).default('on').shape('email');
// @ts-expect-error 先 shape 再 array，数组列不能再挂 enum
pgField.text('emails').shape('email').array().enum(['a', 'b']);
// @ts-expect-error 先 array 再 enum，不能再挂 shape
pgField.text('tags').array().enum(['on', 'off']).shape('email');
// @ts-expect-error 已挂 struct 后不能再挂 struct
pgField.json().struct(details).struct(details);
// @ts-expect-error json notNull 之后不能再挂 struct
pgField.json().struct(details).notNull().struct(details);
// @ts-expect-error mysql 已挂 shape 后不能再挂 enum
mysqlField.varchar('email', { length: 32 }).shape('email').enum(['a', 'b']);
// @ts-expect-error sqlite 已挂 enum 后不能再挂 shape
sqliteField.text('role').enum(['on', 'off']).shape('email');
// @ts-expect-error singlestore 已挂 struct 后不能再挂 struct
singlestoreField.json().struct(details).struct(details);
// @ts-expect-error 数字列已挂 enum 后不能再挂 enum
pgField.integer('qty').enum([1, 2]).enum([3, 4]);

const afterShapeDefault = pgField.text('email').shape('email');
afterShapeDefault.default('neo@example.com');
const afterEnumDefault = mysqlField.varchar('role', { length: 8 }).enum(['on', 'off']);
afterEnumDefault.default('on');
// @ts-expect-error mysql varchar enum 收窄后 default 不能接受其它字符串
afterEnumDefault.default('maybe');
const afterSqliteEnum = sqliteField.text('role').enum(['on', 'off']);
afterSqliteEnum.default('off');
// @ts-expect-error sqlite enum 收窄后 default 不能接受其它字符串
afterSqliteEnum.default('maybe');

const pgCombo = pgTable('pg_combo', {
  email: pgField.varchar('email', { length: 64 }).shape('email').notNull(),
  homepage: pgField.char('homepage').shape('url'),
  uid: pgField.text('uid').shape('ulid').notNull(),
  ip: pgField.text('ip').shape('ip', ['v4', 'v6']).notNull(),
  digest: pgField.text('digest').shape('hash', 'sha256').notNull(),
  role: pgField.text('role').enum(role).notNull().default('admin'),
  qty: pgField.smallint('qty').enum([1, 2, 3]).notNull(),
  score: pgField.real('score').enum([1.5, 2.5]),
  tags: pgField.varchar('tags').array().enum(['on', 'off']).notNull(),
  emails: pgField.text('emails').shape('email').array().notNull(),
  codes: pgField.integer('codes').array().enum([1, 2]).notNull(),
  meta: pgField.jsonb('meta').struct(details).notNull(),
  metas: pgField.json('metas').struct(details).array().notNull(),
  late: pgField.text('late').notNull().enum(['on', 'off']),
});
const pgComboInput = drizzleInput(pgCombo);
const pgComboOutput = drizzleOutput(pgCombo);
type PgComboInput = Validator.Infer<typeof pgComboInput>;
type PgComboOutput = Validator.Infer<typeof pgComboOutput>;
type PgComboInsert = InferInsertModel<typeof pgCombo>;
type PgComboSelect = InferSelectModel<typeof pgCombo>;

expectType<TypeEqual<PgComboInput['email'], string>>(true);
expectType<TypeEqual<PgComboInput['homepage'], string | null | undefined>>(true);
expectType<TypeEqual<PgComboInput['role'], 'admin' | 'user' | undefined>>(true);
expectType<TypeEqual<PgComboInput['qty'], 1 | 2 | 3>>(true);
expectType<TypeEqual<PgComboInput['score'], 1.5 | 2.5 | null | undefined>>(true);
expectType<TypeEqual<PgComboInput['tags'], ('on' | 'off')[]>>(true);
expectType<TypeEqual<PgComboInput['emails'], string[]>>(true);
expectType<TypeEqual<PgComboInput['codes'], (1 | 2)[]>>(true);
expectType<TypeEqual<PgComboInput['meta'], { a: number }>>(true);
expectType<TypeEqual<PgComboInput['metas'], { a: number }[]>>(true);
expectType<TypeEqual<PgComboInput['late'], 'on' | 'off'>>(true);
expectType<TypeEqual<PgComboInput['email'], PgComboInsert['email']>>(true);
expectType<TypeEqual<PgComboInput['tags'], PgComboInsert['tags']>>(true);
expectType<TypeEqual<PgComboOutput['homepage'], string | null>>(true);
expectType<TypeEqual<PgComboOutput['role'], 'admin' | 'user'>>(true);
expectType<TypeEqual<PgComboOutput['meta'], PgComboSelect['meta']>>(true);

declare const badPgEmail: number;
// @ts-expect-error varchar email 不能是 number
const badPgEmailValue: PgComboInput['email'] = badPgEmail;
void badPgEmailValue;
declare const badPgRole: 'guest';
// @ts-expect-error 对象枚举不能接受其它值
const badPgRoleValue: PgComboInput['role'] = badPgRole;
void badPgRoleValue;
declare const badPgTags: string[];
// @ts-expect-error 数组枚举元素必须匹配
const badPgTagsValue: PgComboInput['tags'] = badPgTags;
void badPgTagsValue;

const mysqlCombo = mysqlTable('mysql_combo', {
  email: mysqlField.varchar('email', { length: 64 }).shape('email').notNull(),
  code: mysqlField.char('code', { length: 1 }).enum(['Y', 'N']).notNull(),
  body: mysqlField.longtext('body').shape('url'),
  qty: mysqlField.int('qty').enum([1, 2, 3]).notNull(),
  year: mysqlField.year('year').enum([2024, 2025]),
  meta: mysqlField.json('meta').struct(details).notNull(),
  role: mysqlField.text('role').enum(role).notNull().default('user'),
});
const mysqlComboInput = drizzleInput(mysqlCombo);
const mysqlComboOutput = drizzleOutput(mysqlCombo);
type MysqlComboInput = Validator.Infer<typeof mysqlComboInput>;
type MysqlComboOutput = Validator.Infer<typeof mysqlComboOutput>;
expectType<TypeEqual<MysqlComboInput['email'], string>>(true);
expectType<TypeEqual<MysqlComboInput['code'], 'Y' | 'N'>>(true);
expectType<TypeEqual<MysqlComboInput['body'], string | null | undefined>>(true);
expectType<TypeEqual<MysqlComboInput['qty'], 1 | 2 | 3>>(true);
expectType<TypeEqual<MysqlComboInput['year'], 2024 | 2025 | null | undefined>>(true);
expectType<TypeEqual<MysqlComboInput['meta'], { a: number }>>(true);
expectType<TypeEqual<MysqlComboInput['role'], 'admin' | 'user' | undefined>>(true);
expectType<TypeEqual<MysqlComboOutput['body'], string | null>>(true);
expectType<TypeEqual<MysqlComboInput['qty'], InferInsertModel<typeof mysqlCombo>['qty']>>(
  true,
);

const sqliteCombo = sqliteTable('sqlite_combo', {
  email: sqliteField.text('email').shape('email').notNull(),
  role: sqliteField.text('role').enum(['on', 'off']).notNull().default('on'),
  qty: sqliteField.integer('qty').enum([1, 2, 3]).notNull(),
  score: sqliteField.numeric('score', { mode: 'number' }).enum([1, 2]),
  meta: sqliteField.text('meta', { mode: 'json' }).struct(details).notNull(),
  blobMeta: sqliteField.blob('blob_meta', { mode: 'json' }).struct(details).notNull(),
  namedBlob: sqliteField.blob('named_blob', { mode: 'json' }).struct(details),
});
const sqliteComboInput = drizzleInput(sqliteCombo);
const sqliteComboOutput = drizzleOutput(sqliteCombo);
type SqliteComboInput = Validator.Infer<typeof sqliteComboInput>;
type SqliteComboOutput = Validator.Infer<typeof sqliteComboOutput>;
expectType<TypeEqual<SqliteComboInput['email'], string>>(true);
expectType<TypeEqual<SqliteComboInput['role'], 'on' | 'off' | undefined>>(true);
expectType<TypeEqual<SqliteComboInput['qty'], 1 | 2 | 3>>(true);
expectType<TypeEqual<SqliteComboInput['score'], 1 | 2 | null | undefined>>(true);
expectType<TypeEqual<SqliteComboInput['meta'], { a: number }>>(true);
expectType<TypeEqual<SqliteComboInput['blobMeta'], { a: number }>>(true);
expectType<TypeEqual<SqliteComboInput['namedBlob'], { a: number } | null | undefined>>(
  true,
);
expectType<TypeEqual<SqliteComboOutput['namedBlob'], { a: number } | null>>(true);
expectType<
  TypeEqual<SqliteComboInput['meta'], InferInsertModel<typeof sqliteCombo>['meta']>
>(true);

const ssCombo = singlestoreTable('ss_combo', {
  email: singlestoreField.varchar('email', { length: 64 }).shape('email').notNull(),
  code: singlestoreField.char('code').enum(['Y', 'N']).notNull(),
  uid: singlestoreField.tinytext('uid').shape('ulid').notNull(),
  qty: singlestoreField.smallint('qty').enum([1, 2]).notNull(),
  meta: singlestoreField.json('meta').struct(details).notNull(),
  role: singlestoreField.text('role').enum(['admin', 'user']),
});
const ssComboInput = drizzleInput(ssCombo);
type SsComboInput = Validator.Infer<typeof ssComboInput>;
expectType<TypeEqual<SsComboInput['email'], string>>(true);
expectType<TypeEqual<SsComboInput['code'], 'Y' | 'N'>>(true);
expectType<TypeEqual<SsComboInput['uid'], string>>(true);
expectType<TypeEqual<SsComboInput['qty'], 1 | 2>>(true);
expectType<TypeEqual<SsComboInput['meta'], { a: number }>>(true);
expectType<TypeEqual<SsComboInput['role'], 'admin' | 'user' | null | undefined>>(true);
expectType<TypeEqual<SsComboInput['email'], InferInsertModel<typeof ssCombo>['email']>>(
  true,
);

{
  type PgShape = DrizzleInputShape<typeof pgCombo>;
  type PgOut = DrizzleOutputShape<typeof pgCombo>;
  type MysqlShape = DrizzleInputShape<typeof mysqlCombo>;
  type SqliteShape = DrizzleInputShape<typeof sqliteCombo>;
  type SsShape = DrizzleInputShape<typeof ssCombo>;

  expectType<TypeEqual<PgShape['email'], EmailValidator<string>>>(true);
  expectType<
    TypeEqual<PgShape['homepage'], UrlValidator<string | null | Validator.TOptional>>
  >(true);
  expectType<TypeEqual<PgShape['uid'], UlidValidator<string>>>(true);
  expectType<TypeEqual<PgShape['ip'], IpValidator<string>>>(true);
  expectType<TypeEqual<PgShape['digest'], HashValidator<string>>>(true);
  expectType<
    TypeEqual<PgShape['role'], EnumValidator<'admin' | 'user' | Validator.TOptional>>
  >(true);
  expectType<TypeEqual<PgShape['qty'], EnumValidator<1 | 2 | 3>>>(true);
  expectType<TypeEqual<PgShape['tags'], ArrayValidator<('on' | 'off')[]>>>(true);
  expectType<TypeEqual<PgShape['emails'], ArrayValidator<string[]>>>(true);
  expectType<TypeEqual<PgShape['codes'], ArrayValidator<(1 | 2)[]>>>(true);
  expectType<TypeEqual<PgShape['meta'], ObjectValidator<{ a: number }>>>(true);
  expectType<TypeEqual<PgShape['metas'], ArrayValidator<{ a: number }[]>>>(true);
  expectType<TypeEqual<PgOut['homepage'], UrlValidator<string | null>>>(true);

  expectType<TypeEqual<MysqlShape['email'], EmailValidator<string>>>(true);
  expectType<TypeEqual<MysqlShape['code'], EnumValidator<'Y' | 'N'>>>(true);
  expectType<
    TypeEqual<MysqlShape['body'], UrlValidator<string | null | Validator.TOptional>>
  >(true);
  expectType<TypeEqual<MysqlShape['qty'], EnumValidator<1 | 2 | 3>>>(true);
  expectType<TypeEqual<MysqlShape['meta'], ObjectValidator<{ a: number }>>>(true);

  expectType<TypeEqual<SqliteShape['email'], EmailValidator<string>>>(true);
  expectType<
    TypeEqual<SqliteShape['role'], EnumValidator<'on' | 'off' | Validator.TOptional>>
  >(true);
  expectType<TypeEqual<SqliteShape['qty'], EnumValidator<1 | 2 | 3>>>(true);
  expectType<TypeEqual<SqliteShape['meta'], ObjectValidator<{ a: number }>>>(true);
  expectType<TypeEqual<SqliteShape['blobMeta'], ObjectValidator<{ a: number }>>>(true);

  expectType<TypeEqual<SsShape['email'], EmailValidator<string>>>(true);
  expectType<TypeEqual<SsShape['code'], EnumValidator<'Y' | 'N'>>>(true);
  expectType<TypeEqual<SsShape['uid'], UlidValidator<string>>>(true);
  expectType<TypeEqual<SsShape['meta'], ObjectValidator<{ a: number }>>>(true);
}

const optionalCombo = pgTable('optional_combo', {
  email: pgField.varchar('email').shape('email'),
  role: pgField.char('role').enum(['on', 'off']),
  meta: pgField.jsonb('meta').struct(details),
  tags: pgField.text('tags').array().shape('email'),
});
const optionalInput = drizzleInput(optionalCombo);
const optionalOutput = drizzleOutput(optionalCombo);
type OptionalInput = Validator.Infer<typeof optionalInput>;
type OptionalOutput = Validator.Infer<typeof optionalOutput>;
expectType<TypeEqual<OptionalInput['email'], string | null | undefined>>(true);
expectType<TypeEqual<OptionalInput['role'], 'on' | 'off' | null | undefined>>(true);
expectType<TypeEqual<OptionalInput['meta'], { a: number } | null | undefined>>(true);
expectType<TypeEqual<OptionalInput['tags'], string[] | null | undefined>>(true);
expectType<TypeEqual<OptionalOutput['email'], string | null>>(true);
expectType<TypeEqual<OptionalOutput['role'], 'on' | 'off' | null>>(true);
expectType<TypeEqual<OptionalOutput['meta'], { a: number } | null>>(true);

{
  type OptionalShape = DrizzleInputShape<typeof optionalCombo>;
  expectType<
    TypeEqual<OptionalShape['email'], EmailValidator<string | null | Validator.TOptional>>
  >(true);
  expectType<
    TypeEqual<
      OptionalShape['role'],
      EnumValidator<'on' | 'off' | null | Validator.TOptional>
    >
  >(true);
  expectType<
    TypeEqual<
      OptionalShape['meta'],
      ObjectValidator<{ a: number } | null | Validator.TOptional>
    >
  >(true);
  expectType<
    TypeEqual<
      OptionalShape['tags'],
      ArrayValidator<string[] | null | Validator.TOptional>
    >
  >(true);
}
