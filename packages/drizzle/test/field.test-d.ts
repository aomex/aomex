import type { InferInsertModel, InferSelectModel } from 'drizzle-orm';
import { rule, schema, type Validator } from '@aomex/common';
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
// @ts-expect-error 根入口不导出方言列工厂
import { pgField as pgFieldFromRoot } from '../src/index';
void pgFieldFromRoot;
// @ts-expect-error 根入口不导出方言表工厂
import { pgTable as pgTableFromRoot } from '../src/index';
void pgTableFromRoot;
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

const rows = pgTable('json_rows', {
  unnamed: pgField.json().struct(details).notNull(),
  named: pgField.json('named_details').struct(details).notNull(),
  binary: pgField.jsonb().struct(details).notNull(),
  namedBin: pgField.jsonb('named_bin').struct(details),
  tags: pgField.json().struct(rule.array(rule.string())).notNull(),
  items: pgField.json().array().struct(rule.array(details)).notNull(),
  raw: pgField.json().struct(rule.string()).notNull(),
  fields: pgField.json().struct({ a: rule.int() }).notNull(),
  fromSchema: pgField
    .json()
    .struct(schema({ a: rule.int() }))
    .notNull(),
  flag: pgField.text('flag').enum(['on', 'off']).notNull(),
  late: pgField.text('late').notNull().enum(['on', 'off']),
});

const input = drizzleInput(rows);
const output = drizzleOutput(rows);
type Input = Validator.Infer<typeof input>;
type Output = Validator.Infer<typeof output>;
type Insert = InferInsertModel<typeof rows>;
type Select = InferSelectModel<typeof rows>;

expectType<TypeEqual<Input['unnamed'], { a: number }>>(true);
expectType<TypeEqual<Input['named'], { a: number }>>(true);
expectType<TypeEqual<Input['binary'], { a: number }>>(true);
expectType<TypeEqual<Input['namedBin'], { a: number } | null | undefined>>(true);
expectType<TypeEqual<Input['tags'], string[]>>(true);
expectType<TypeEqual<Input['items'], { a: number }[]>>(true);
expectType<TypeEqual<Input['raw'], string>>(true);
expectType<TypeEqual<Input['fields'], { a: number }>>(true);
expectType<TypeEqual<Input['fromSchema'], { a: number }>>(true);
expectType<TypeEqual<Input['flag'], 'on' | 'off'>>(true);
expectType<TypeEqual<Input['late'], 'on' | 'off'>>(true);
expectType<TypeEqual<Input['unnamed'], Insert['unnamed']>>(true);
expectType<TypeEqual<Input['items'], Insert['items']>>(true);
expectType<TypeEqual<Input['raw'], Insert['raw']>>(true);
expectType<TypeEqual<Input['flag'], Insert['flag']>>(true);
expectType<TypeEqual<Output['unnamed'], Select['unnamed']>>(true);
expectType<TypeEqual<Output['namedBin'], Select['namedBin']>>(true);
expectType<TypeEqual<Output['flag'], Select['flag']>>(true);

declare const badDetails: { a: string };
// @ts-expect-error json 结构不能接受错误字段类型
const badUnnamed: Input['unnamed'] = badDetails;
void badUnnamed;
declare const badRaw: number;
// @ts-expect-error json 字符串结构不能接受 number
const badRawValue: Input['raw'] = badRaw;
void badRawValue;
declare const badFlag: 'maybe';
// @ts-expect-error text 枚举不能接受其它字符串
const badFlagValue: Input['flag'] = badFlag;
void badFlagValue;
declare const badItems: { a: string }[];
// @ts-expect-error json 数组元素类型必须匹配
const badItemsValue: Input['items'] = badItems;
void badItemsValue;

const mysqlRows = mysqlTable('mysql_json_rows', {
  meta: mysqlField.json().struct(details).notNull(),
  named: mysqlField.json('named_meta').struct(details).notNull(),
});
const mysqlInput = drizzleInput(mysqlRows);
type MysqlInput = Validator.Infer<typeof mysqlInput>;
expectType<TypeEqual<MysqlInput['meta'], { a: number }>>(true);
expectType<TypeEqual<MysqlInput['named'], { a: number }>>(true);

const sqliteRows = sqliteTable('sqlite_json_rows', {
  meta: sqliteField.text({ mode: 'json' }).struct(details).notNull(),
  named: sqliteField.text('named_meta', { mode: 'json' }).struct(details).notNull(),
});
const sqliteInput = drizzleInput(sqliteRows);
type SqliteInput = Validator.Infer<typeof sqliteInput>;
expectType<TypeEqual<SqliteInput['meta'], { a: number }>>(true);
expectType<TypeEqual<SqliteInput['named'], { a: number }>>(true);

const ssRows = singlestoreTable('ss_json_rows', {
  meta: singlestoreField.json('meta').struct(details).notNull(),
});
const ssInput = drizzleInput(ssRows);
type SsInput = Validator.Infer<typeof ssInput>;
expectType<TypeEqual<SsInput['meta'], { a: number }>>(true);
expectType<TypeEqual<SsInput['meta'], InferInsertModel<typeof ssRows>['meta']>>(true);

const namedText = pgField.text('email');
expectType<TypeEqual<(typeof namedText)['_']['name'], 'email'>>(true);
const unnamedText = pgField.text();
expectType<TypeEqual<(typeof unnamedText)['_']['name'], ''>>(true);
const enumText = pgField.text({ enum: ['a', 'b'] as const });
expectType<TypeEqual<(typeof enumText)['_']['data'], 'a' | 'b'>>(true);
const namedEnumText = pgField.text('role', { enum: ['admin', 'user'] as const });
expectType<TypeEqual<(typeof namedEnumText)['_']['name'], 'role'>>(true);
expectType<TypeEqual<(typeof namedEnumText)['_']['data'], 'admin' | 'user'>>(true);
const stringTs = pgField.timestamp('created', { mode: 'string' });
expectType<TypeEqual<(typeof stringTs)['_']['data'], string>>(true);
const dateTs = pgField.timestamp('created_at');
expectType<TypeEqual<(typeof dateTs)['_']['data'], Date>>(true);
const numericNumber = pgField.numeric('amount', { mode: 'number' });
expectType<TypeEqual<(typeof numericNumber)['_']['data'], number>>(true);
const mysqlVarchar = mysqlField.varchar('title', { length: 16 });
expectType<TypeEqual<(typeof mysqlVarchar)['_']['name'], 'title'>>(true);
expectType<TypeEqual<(typeof mysqlVarchar)['_']['data'], string>>(true);
const sqliteText = sqliteField.text('body');
expectType<TypeEqual<(typeof sqliteText)['_']['name'], 'body'>>(true);
const sqliteBlobDefault = sqliteField.blob();
expectType<TypeEqual<(typeof sqliteBlobDefault)['_']['data'], Buffer>>(true);
const sqliteBlobNamed = sqliteField.blob('raw');
expectType<TypeEqual<(typeof sqliteBlobNamed)['_']['data'], Buffer>>(true);
const sqliteBlobJson = sqliteField.blob({ mode: 'json' });
expectType<TypeEqual<(typeof sqliteBlobJson)['_']['dataType'], 'json'>>(true);
const drizzleEnumText = pgField.text('role', { enum: ['admin', 'user'] });
expectType<TypeEqual<'shape' extends keyof typeof drizzleEnumText ? true : false, false>>(
  true,
);
expectType<TypeEqual<'enum' extends keyof typeof drizzleEnumText ? true : false, false>>(
  true,
);
const drizzleEnumArray = pgField.text('roles', { enum: ['admin', 'user'] }).array();
expectType<
  TypeEqual<'shape' extends keyof typeof drizzleEnumArray ? true : false, false>
>(true);

const hidden = pgField.text('email').shape('email').notNull();
expectType<TypeEqual<'$type' extends keyof typeof hidden ? true : false, false>>(true);
expectType<TypeEqual<'shape' extends keyof typeof hidden ? true : false, false>>(true);
expectType<TypeEqual<'enum' extends keyof typeof hidden ? true : false, false>>(true);
expectType<
  TypeEqual<
    'shape' extends keyof ReturnType<typeof pgField.integer> ? true : false,
    false
  >
>(true);
expectType<
  TypeEqual<'struct' extends keyof ReturnType<typeof pgField.text> ? true : false, false>
>(true);
expectType<
  TypeEqual<'shape' extends keyof ReturnType<typeof pgField.json> ? true : false, false>
>(true);

// @ts-expect-error 隐藏后不能调用 $type
hidden.$type();
// @ts-expect-error sqlite 默认 blob 没有 struct
sqliteField.blob().struct(details);
// @ts-expect-error drizzle enum 列没有 shape
pgField.text('role', { enum: ['admin', 'user'] }).shape('email');
// @ts-expect-error integer 没有 shape
pgField.integer('age').shape('email');
// @ts-expect-error uuid 没有 shape
pgField.uuid('uid').shape('email');
// @ts-expect-error ip 必须给出版本
pgField.text('ip').shape('ip');
// @ts-expect-error hash 必须给出算法
pgField.text('digest').shape('hash');
// @ts-expect-error json 列不能挂枚举
pgField.json().enum(['on', 'off']);
// @ts-expect-error 字符串列不能挂数字枚举
pgField.text('flag').enum([1, 2]);
// @ts-expect-error 数字列不能挂字符串枚举
pgField.integer('qty').enum(['on', 'off']);
// @ts-expect-error 旧名 jsonType 已去掉
pgField.json().jsonType(details);
// @ts-expect-error text 列不能挂 json 结构
pgField.text('age').struct(details);
// @ts-expect-error integer 列不能挂 json 结构
pgField.integer('age').struct(details);

const nested = rule.object({
  a: rule.int(),
  child: rule.object({
    ok: rule.boolean(),
  }),
});
const combo = pgTable('json_combo', {
  required: pgField.json().struct(details).notNull(),
  optional: pgField.json().struct(details),
  defaulted: pgField.json().struct(details).notNull().default({ a: 0 }),
  nested: pgField.json('nested').struct(nested).notNull(),
  flag: pgField.json().struct(rule.boolean()).notNull(),
  qty: pgField.json().struct(rule.number()).notNull(),
  tags: pgField.json().struct(rule.array(rule.string())),
  binary: pgField.jsonb().struct(nested),
  role: pgField.text('role').enum(['on', 'off']).notNull().default('on'),
  email: pgField.text('email').shape('email'),
});
const comboInput = drizzleInput(combo);
const comboOutput = drizzleOutput(combo);
type ComboInput = Validator.Infer<typeof comboInput>;
type ComboOutput = Validator.Infer<typeof comboOutput>;
type ComboInsert = InferInsertModel<typeof combo>;
type ComboSelect = InferSelectModel<typeof combo>;

expectType<TypeEqual<ComboInput['required'], { a: number }>>(true);
expectType<TypeEqual<ComboInput['optional'], { a: number } | null | undefined>>(true);
expectType<TypeEqual<ComboInput['defaulted'], { a: number } | undefined>>(true);
expectType<TypeEqual<ComboInput['nested'], { a: number; child: { ok: boolean } }>>(true);
expectType<TypeEqual<ComboInput['flag'], boolean>>(true);
expectType<TypeEqual<ComboInput['qty'], number>>(true);
expectType<TypeEqual<ComboInput['tags'], string[] | null | undefined>>(true);
expectType<
  TypeEqual<
    ComboInput['binary'],
    { a: number; child: { ok: boolean } } | null | undefined
  >
>(true);
expectType<TypeEqual<ComboInput['role'], 'on' | 'off' | undefined>>(true);
expectType<TypeEqual<ComboInput['email'], string | null | undefined>>(true);
expectType<TypeEqual<ComboOutput['optional'], { a: number } | null>>(true);
expectType<TypeEqual<ComboOutput['defaulted'], { a: number }>>(true);
expectType<TypeEqual<undefined extends ComboOutput['optional'] ? true : false, false>>(
  true,
);
expectType<TypeEqual<ComboInput['required'], ComboInsert['required']>>(true);
expectType<TypeEqual<ComboInput['optional'], ComboInsert['optional']>>(true);
expectType<TypeEqual<ComboInput['defaulted'], ComboInsert['defaulted']>>(true);
expectType<TypeEqual<ComboOutput['optional'], ComboSelect['optional']>>(true);
expectType<TypeEqual<ComboOutput['nested'], ComboSelect['nested']>>(true);

declare const comboOptionalUndef: undefined;
// @ts-expect-error output 可空 json 不能是 undefined
const badComboOptional: ComboOutput['optional'] = comboOptionalUndef;
void badComboOptional;
declare const comboFlag: string;
// @ts-expect-error json boolean 结构不能是 string
const badComboFlag: ComboInput['flag'] = comboFlag;
void badComboFlag;
declare const comboNested: { a: number; child: { ok: string } };
// @ts-expect-error 嵌套 json 字段类型必须匹配
const badComboNested: ComboInput['nested'] = comboNested;
void badComboNested;
declare const comboExtra: { a: number; b: number };
const extraCombo: ComboInput['required'] = comboExtra;
void extraCombo;

const mysqlUnnamed = mysqlTable('mysql_json_unnamed', {
  meta: mysqlField.json().struct(details).notNull(),
  optional: mysqlField.json().struct(details),
});
const mysqlUnnamedInput = drizzleInput(mysqlUnnamed);
type MysqlUnnamed = Validator.Infer<typeof mysqlUnnamedInput>;
expectType<TypeEqual<MysqlUnnamed['meta'], { a: number }>>(true);
expectType<TypeEqual<MysqlUnnamed['optional'], { a: number } | null | undefined>>(true);

const sqliteUnnamed = sqliteTable('sqlite_json_unnamed', {
  meta: sqliteField.text({ mode: 'json' }).struct(details).notNull(),
  optional: sqliteField.text('optional_meta', { mode: 'json' }).struct(details),
});
const sqliteUnnamedInput = drizzleInput(sqliteUnnamed);
type SqliteUnnamed = Validator.Infer<typeof sqliteUnnamedInput>;
expectType<TypeEqual<SqliteUnnamed['meta'], { a: number }>>(true);
expectType<TypeEqual<SqliteUnnamed['optional'], { a: number } | null | undefined>>(true);

const ssUnnamed = singlestoreTable('ss_json_unnamed', {
  meta: singlestoreField.json().struct(details).notNull(),
  named: singlestoreField.json('named_meta').struct(details),
});
const ssUnnamedInput = drizzleInput(ssUnnamed);
type SsUnnamed = Validator.Infer<typeof ssUnnamedInput>;
expectType<TypeEqual<SsUnnamed['meta'], { a: number }>>(true);
expectType<TypeEqual<SsUnnamed['named'], { a: number } | null | undefined>>(true);

const arrayMarked = pgTable('array_marked', {
  tags: pgField.text('tags').array().enum(['on', 'off']).notNull(),
  emails: pgField.text('emails').array().shape('email').notNull(),
  codes: pgField.integer('codes').array().enum([1, 2]).notNull(),
  copied: pgField.text('copied').enum(['on', 'off']).array().notNull(),
  metas: pgField.json('metas').struct(details).array().notNull(),
});
const arrayMarkedInput = drizzleInput(arrayMarked);
type ArrayMarked = Validator.Infer<typeof arrayMarkedInput>;
expectType<TypeEqual<ArrayMarked['tags'], ('on' | 'off')[]>>(true);
expectType<TypeEqual<ArrayMarked['emails'], string[]>>(true);
expectType<TypeEqual<ArrayMarked['codes'], (1 | 2)[]>>(true);
expectType<TypeEqual<ArrayMarked['copied'], ('on' | 'off')[]>>(true);
expectType<TypeEqual<ArrayMarked['metas'], { a: number }[]>>(true);
expectType<TypeEqual<InferInsertModel<typeof arrayMarked>['copied'], ('on' | 'off')[]>>(
  true,
);

const nestedMarked = pgTable('nested_marked', {
  enums: pgField.text('enums').enum(['a', 'b']).array().array().notNull(),
  tagged: pgField.text('tagged').array().enum(['a', 'b']).array().notNull(),
  nestedEnum: pgField.text('nested_enum').array().array().enum(['a', 'b']).notNull(),
  nestedShape: pgField.text('nested_shape').array().array().shape('email').notNull(),
  codes: pgField.integer('codes').array().array().enum([1, 2]).notNull(),
  jsons: pgField.json('jsons').struct(details).array().array().notNull(),
  jsonArr: pgField.json('json_arr').struct(rule.array(rule.string())).array().notNull(),
  nestedJson: pgField
    .json('nested_json')
    .array()
    .array()
    .struct(rule.array(rule.array(details)))
    .notNull(),
  one: pgField.text('one').enum(['a', 'b']).array().notNull(),
});
const nestedMarkedInput = drizzleInput(nestedMarked);
const nestedMarkedOutput = drizzleOutput(nestedMarked);
type NestedMarked = Validator.Infer<typeof nestedMarkedInput>;
type NestedMarkedOutput = Validator.Infer<typeof nestedMarkedOutput>;
type NestedInsert = InferInsertModel<typeof nestedMarked>;
expectType<TypeEqual<NestedMarked['one'], ('a' | 'b')[]>>(true);
expectType<TypeEqual<NestedMarked['enums'], ('a' | 'b')[][]>>(true);
expectType<TypeEqual<NestedMarked['tagged'], ('a' | 'b')[][]>>(true);
expectType<TypeEqual<NestedMarked['nestedEnum'], ('a' | 'b')[][]>>(true);
expectType<TypeEqual<NestedMarked['nestedShape'], string[][]>>(true);
expectType<TypeEqual<NestedMarked['codes'], (1 | 2)[][]>>(true);
expectType<TypeEqual<NestedMarked['jsons'], { a: number }[][]>>(true);
expectType<TypeEqual<NestedMarked['jsonArr'], string[][]>>(true);
expectType<TypeEqual<NestedMarked['nestedJson'], { a: number }[][]>>(true);
expectType<TypeEqual<NestedInsert['enums'], NestedMarked['enums']>>(true);
expectType<TypeEqual<NestedMarkedOutput['jsons'], { a: number }[][]>>(true);
expectType<TypeEqual<NestedMarkedOutput['nestedEnum'], ('a' | 'b')[][]>>(true);

const nestedEnumBuilder = pgField.text('enums').enum(['a', 'b']).array().array();
expectType<
  TypeEqual<
    (typeof nestedEnumBuilder)['_'] extends { $type: infer T } ? T : never,
    ('a' | 'b')[][]
  >
>(true);
const nestedJsonBuilder = pgField.json().struct(details).array().array();
expectType<
  TypeEqual<
    (typeof nestedJsonBuilder)['_'] extends { $type: infer T } ? T : never,
    { a: number }[][]
  >
>(true);
const oneArrayBuilder = pgField.text('one').enum(['a', 'b']).array().notNull();
expectType<
  TypeEqual<
    (typeof oneArrayBuilder)['_'] extends { $type: infer T } ? T : never,
    ('a' | 'b')[]
  >
>(true);

// @ts-expect-error 数组元素枚举必须匹配元素类型
pgField.text('tags').array().enum([1, 2]);
// @ts-expect-error 二维数字数组不能挂字符串枚举
pgField.integer('codes').array().array().enum(['a', 'b']);
// @ts-expect-error 二维字符串数组不能挂数字枚举
pgField.text('tags').array().array().enum([1, 2]);
pgField
  .text('roles', { enum: ['admin', 'user'] })
  .array()
  .array()
  // @ts-expect-error drizzle enum 二维数组不能再挂 shape
  .shape('email');
// @ts-expect-error 二维 json 数组结构必须是二维数组
pgField.json().array().array().struct(details);

const returned = pgField.text('role').enum(['on', 'off']).notNull();
type ReturnedDollar = (typeof returned)['_'] extends { $type: infer T } ? T : never;
expectType<TypeEqual<ReturnedDollar, 'on' | 'off'>>(true);
expectType<TypeEqual<(typeof returned)['_']['data'], string>>(true);
expectType<TypeEqual<(typeof returned)['_']['notNull'], true>>(true);

const shaped = pgField.text('email').shape('email').notNull();
expectType<TypeEqual<(typeof shaped)['_']['data'], string>>(true);

const afterEnum = pgField.text('role').enum(['on', 'off']);
afterEnum.default('on');
// @ts-expect-error enum 收窄后 default 不能接受其它字符串
afterEnum.default('maybe');

const retyped = pgTable('retyped', {
  meta: pgField.json('meta').struct(details).notNull(),
  flag: pgField.text('flag').enum(['on', 'off']).notNull(),
  emptyJson: pgField.json('empty_json').struct({}).notNull(),
  emptyObj: pgField.json('empty_obj').struct(rule.object()).notNull(),
});
const retypedInput = drizzleInput(retyped);
type RetypedInput = Validator.Infer<typeof retypedInput>;
expectType<TypeEqual<Simplify<RetypedInput['meta']>, { a: number }>>(true);
expectType<TypeEqual<RetypedInput['flag'], 'on' | 'off'>>(true);
expectType<TypeEqual<RetypedInput['emptyJson'], {}>>(true);
expectType<TypeEqual<RetypedInput['emptyObj'], { [K: string]: unknown }>>(true);

declare const retypedMeta: { a: string };
// @ts-expect-error json 结构字段类型仍须匹配
const badRetypedMeta: RetypedInput['meta'] = retypedMeta;
void badRetypedMeta;
declare const retypedFlag: 'maybe';
// @ts-expect-error 枚举不能接受被收窄掉的值
const badRetypedFlag: RetypedInput['flag'] = retypedFlag;
void badRetypedFlag;
declare const emptyObjBad: number;
// @ts-expect-error rule.object() 不能是 number
const badEmptyObj: RetypedInput['emptyObj'] = emptyObjBad;
void badEmptyObj;

const shapes = pgTable('shapes', {
  email: pgField.text('email').shape('email').notNull(),
  homepage: pgField.text('homepage').shape('url').notNull(),
  uid: pgField.text('uid').shape('ulid').notNull(),
  ip: pgField.text('ip').shape('ip', ['v4', 'v6']).notNull(),
  digest: pgField.text('digest').shape('hash', 'sha256').notNull(),
  qty: pgField.integer('qty').enum([1, 2, 3]).notNull(),
});
const shapeInput = drizzleInput(shapes);
type ShapeInput = Validator.Infer<typeof shapeInput>;
expectType<TypeEqual<ShapeInput['email'], string>>(true);
expectType<TypeEqual<ShapeInput['qty'], 1 | 2 | 3>>(true);

// @ts-expect-error json 结构顶层不能含 null
pgField.json().struct(details.nullable());
// @ts-expect-error json 结构顶层不能含 undefined
pgField.json().struct(details.optional());
// @ts-expect-error json 不能挂可空 string
pgField.json().struct(rule.string().nullable());
// @ts-expect-error json 不能挂含 null 的联合
pgField.json().struct(rule.anyOf([details, rule.literal(null)]));
// @ts-expect-error json 不能挂 null 字面量
pgField.json().struct(rule.literal(null));
// @ts-expect-error 可空列也不能把 nullable 写进结构 Infer
pgField.json('meta').struct(details.nullable());
pgField.json().struct(rule.any());
pgField.json().array().struct(rule.array(details));
pgField.json().array().struct(rule.array(details.nullable()));
// @ts-expect-error text 列不能挂空对象结构
pgField.text('name').struct({});
// @ts-expect-error timestamp 列不能挂枚举
pgField.timestamp('created').enum(['on', 'off']);
// @ts-expect-error 已挂 shape 后不能再挂 enum
pgField.text('email').shape('email').enum(['a', 'b']);
// @ts-expect-error 已挂 enum 后不能再挂 shape
pgField.text('role').enum(['on', 'off']).shape('email');
// @ts-expect-error 已挂 struct 后不能再挂 struct
pgField.json().struct(details).struct(details);

{
  type InputShape = DrizzleInputShape<typeof rows>;
  type OutputShape = DrizzleOutputShape<typeof rows>;
  type ComboShape = DrizzleInputShape<typeof combo>;
  type ArrayShape = DrizzleInputShape<typeof arrayMarked>;
  type NestedShape = DrizzleInputShape<typeof nestedMarked>;
  type ShapeTable = DrizzleInputShape<typeof shapes>;

  expectType<TypeEqual<InputShape['unnamed'], ObjectValidator<{ a: number }>>>(true);
  expectType<TypeEqual<InputShape['fields'], ObjectValidator<{ a: number }>>>(true);
  expectType<TypeEqual<InputShape['fromSchema'], ObjectValidator<{ a: number }>>>(true);
  expectType<TypeEqual<InputShape['flag'], EnumValidator<'on' | 'off'>>>(true);
  expectType<TypeEqual<InputShape['tags'], ArrayValidator<string[]>>>(true);
  expectType<TypeEqual<InputShape['items'], ArrayValidator<{ a: number }[]>>>(true);
  expectType<TypeEqual<OutputShape['namedBin'], ObjectValidator<{ a: number } | null>>>(
    true,
  );
  expectType<
    TypeEqual<
      ComboShape['optional'],
      ObjectValidator<{ a: number } | null | Validator.TOptional>
    >
  >(true);
  expectType<
    TypeEqual<ComboShape['email'], EmailValidator<string | null | Validator.TOptional>>
  >(true);
  expectType<TypeEqual<ArrayShape['tags'], ArrayValidator<('on' | 'off')[]>>>(true);
  expectType<TypeEqual<ArrayShape['emails'], ArrayValidator<string[]>>>(true);
  expectType<TypeEqual<ArrayShape['metas'], ArrayValidator<{ a: number }[]>>>(true);
  expectType<TypeEqual<NestedShape['enums'], ArrayValidator<('a' | 'b')[][]>>>(true);
  expectType<TypeEqual<NestedShape['nestedShape'], ArrayValidator<string[][]>>>(true);
  expectType<TypeEqual<NestedShape['jsons'], ArrayValidator<{ a: number }[][]>>>(true);
  expectType<TypeEqual<NestedShape['jsonArr'], ArrayValidator<string[][]>>>(true);
  expectType<TypeEqual<ShapeTable['email'], EmailValidator<string>>>(true);
  expectType<TypeEqual<ShapeTable['homepage'], UrlValidator<string>>>(true);
  expectType<TypeEqual<ShapeTable['uid'], UlidValidator<string>>>(true);
  expectType<TypeEqual<ShapeTable['ip'], IpValidator<string>>>(true);
  expectType<TypeEqual<ShapeTable['digest'], HashValidator<string>>>(true);
  expectType<TypeEqual<ShapeTable['qty'], EnumValidator<1 | 2 | 3>>>(true);
}

type Simplify<T> = { [K in keyof T]: T[K] };
