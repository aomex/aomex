import type { InferInsertModel, InferSelectModel } from 'drizzle-orm';
import { rule, schema, type Validator } from '@aomex/common';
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
} from 'drizzle-orm/pg-core';
import { json as mysqlJsonCol, mysqlTable } from 'drizzle-orm/mysql-core';
import { sqliteTable, text as sqliteText } from 'drizzle-orm/sqlite-core';
import { json as ssJsonCol, singlestoreTable } from 'drizzle-orm/singlestore-core';
import { expectType, type TypeEqual } from 'ts-expect';
import { drizzleInput, drizzleOutput, withValidator } from '../src/index';

const details = rule.object({
  a: rule.int(),
});
const flagRule = rule.enum(['on', 'off']);

const rows = pgTable('json_rows', {
  unnamed: withValidator(json().notNull(), details),
  named: withValidator(json('named_details').notNull(), details),
  binary: withValidator(jsonb().notNull(), details),
  namedBin: withValidator(jsonb('named_bin'), details),
  tags: withValidator(json().notNull(), rule.array(rule.string())),
  items: withValidator(json().array().notNull(), rule.array(details)),
  raw: withValidator(json().notNull(), rule.string()),
  fields: withValidator(json().notNull(), { a: rule.int() }),
  fromSchema: withValidator(json().notNull(), schema({ a: rule.int() })),
  flag: withValidator(text('flag').notNull(), flagRule),
  late: withValidator(text('late').notNull(), flagRule),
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
// @ts-expect-error json 校验器 Infer 不能接受错误字段类型
const badUnnamed: Input['unnamed'] = badDetails;
void badUnnamed;
declare const badRaw: number;
// @ts-expect-error json 字符串校验器不能接受 number
const badRawValue: Input['raw'] = badRaw;
void badRawValue;
declare const badFlag: 'maybe';
// @ts-expect-error text 枚举校验器不能接受其它字符串
const badFlagValue: Input['flag'] = badFlag;
void badFlagValue;
declare const badItems: { a: string }[];
// @ts-expect-error json 数组元素类型必须匹配
const badItemsValue: Input['items'] = badItems;
void badItemsValue;

const mysqlRows = mysqlTable('mysql_json_rows', {
  meta: withValidator(mysqlJsonCol().notNull(), details),
  named: withValidator(mysqlJsonCol('named_meta').notNull(), details),
});
const mysqlInput = drizzleInput(mysqlRows);
type MysqlInput = Validator.Infer<typeof mysqlInput>;
expectType<TypeEqual<MysqlInput['meta'], { a: number }>>(true);
expectType<TypeEqual<MysqlInput['named'], { a: number }>>(true);

const sqliteRows = sqliteTable('sqlite_json_rows', {
  meta: withValidator(sqliteText({ mode: 'json' }).notNull(), details),
  named: withValidator(sqliteText('named_meta', { mode: 'json' }).notNull(), details),
});
const sqliteInput = drizzleInput(sqliteRows);
type SqliteInput = Validator.Infer<typeof sqliteInput>;
expectType<TypeEqual<SqliteInput['meta'], { a: number }>>(true);
expectType<TypeEqual<SqliteInput['named'], { a: number }>>(true);

const ssRows = singlestoreTable('ss_json_rows', {
  meta: withValidator(ssJsonCol('meta').notNull(), details),
});
const ssInput = drizzleInput(ssRows);
type SsInput = Validator.Infer<typeof ssInput>;
expectType<TypeEqual<SsInput['meta'], { a: number }>>(true);
expectType<TypeEqual<SsInput['meta'], InferInsertModel<typeof ssRows>['meta']>>(true);

// @ts-expect-error 必须传入列 builder 与校验器
withValidator();
// @ts-expect-error 只传列 builder 不够
withValidator(json());
// @ts-expect-error 不能把数字当成列 builder
withValidator(1, details);
// @ts-expect-error 不能把数字当成校验器
withValidator(json(), 1);
// @ts-expect-error text 列不能挂 number 校验器
withValidator(text('age'), rule.int());
// @ts-expect-error integer 列不能挂 string 校验器
withValidator(integer('age'), rule.string());
// @ts-expect-error 不能省略校验器只给 undefined
withValidator(json(), undefined);

const nested = rule.object({
  a: rule.int(),
  child: rule.object({
    ok: rule.boolean(),
  }),
});
const combo = pgTable('json_combo', {
  required: withValidator(json().notNull(), details),
  optional: withValidator(json(), details),
  defaulted: withValidator(json().notNull().default({ a: 0 }), details),
  nested: withValidator(json('nested').notNull(), nested),
  flag: withValidator(json().notNull(), rule.boolean()),
  qty: withValidator(json().notNull(), rule.number()),
  tags: withValidator(json(), rule.array(rule.string())),
  binary: withValidator(jsonb(), nested),
  role: withValidator(text('role').notNull().default('on'), flagRule),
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
// @ts-expect-error json boolean 校验器不能是 string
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
  meta: withValidator(mysqlJsonCol().notNull(), details),
  optional: withValidator(mysqlJsonCol(), details),
});
const mysqlUnnamedInput = drizzleInput(mysqlUnnamed);
type MysqlUnnamed = Validator.Infer<typeof mysqlUnnamedInput>;
expectType<TypeEqual<MysqlUnnamed['meta'], { a: number }>>(true);
expectType<TypeEqual<MysqlUnnamed['optional'], { a: number } | null | undefined>>(true);

const sqliteUnnamed = sqliteTable('sqlite_json_unnamed', {
  meta: withValidator(sqliteText({ mode: 'json' }).notNull(), details),
  optional: withValidator(sqliteText('optional_meta', { mode: 'json' }), details),
});
const sqliteUnnamedInput = drizzleInput(sqliteUnnamed);
type SqliteUnnamed = Validator.Infer<typeof sqliteUnnamedInput>;
expectType<TypeEqual<SqliteUnnamed['meta'], { a: number }>>(true);
expectType<TypeEqual<SqliteUnnamed['optional'], { a: number } | null | undefined>>(true);

const ssUnnamed = singlestoreTable('ss_json_unnamed', {
  meta: withValidator(ssJsonCol().notNull(), details),
  named: withValidator(ssJsonCol('named_meta'), details),
});
const ssUnnamedInput = drizzleInput(ssUnnamed);
type SsUnnamed = Validator.Infer<typeof ssUnnamedInput>;
expectType<TypeEqual<SsUnnamed['meta'], { a: number }>>(true);
expectType<TypeEqual<SsUnnamed['named'], { a: number } | null | undefined>>(true);

const arrayMarked = pgTable('array_marked', {
  tags: withValidator(text('tags').array().notNull(), rule.array(flagRule)),
});
const arrayMarkedInput = drizzleInput(arrayMarked);
type ArrayMarked = Validator.Infer<typeof arrayMarkedInput>;
expectType<TypeEqual<ArrayMarked['tags'], ('on' | 'off')[]>>(true);

// @ts-expect-error 数组元素校验器不能直接挂到 array 列上
withValidator(text('tags').array(), flagRule);

type Simplify<T> = { [K in keyof T]: T[K] };

const returned = withValidator(text('role').notNull(), flagRule);
type ReturnedDollar = (typeof returned)['_'] extends { $type: infer T } ? T : never;
expectType<TypeEqual<ReturnedDollar, 'on' | 'off'>>(true);
expectType<TypeEqual<(typeof returned)['_']['data'], string>>(true);
expectType<TypeEqual<(typeof returned)['_']['notNull'], true>>(true);

const retyped = pgTable('retyped', {
  meta: withValidator(json('meta').$type<{ a: number }>().notNull(), details),
  flag: withValidator(text('flag').$type<'on' | 'off' | 'maybe'>().notNull(), flagRule),
  emptyJson: withValidator(json('empty_json').notNull(), {}),
  emptyObj: withValidator(json('empty_obj').notNull(), rule.object()),
});
const retypedInput = drizzleInput(retyped);
type RetypedInput = Validator.Infer<typeof retypedInput>;
expectType<TypeEqual<Simplify<RetypedInput['meta']>, { a: number }>>(true);
expectType<TypeEqual<RetypedInput['flag'], 'on' | 'off'>>(true);
expectType<TypeEqual<RetypedInput['emptyJson'], {}>>(true);
expectType<TypeEqual<RetypedInput['emptyObj'], { [K: string]: unknown }>>(true);

declare const retypedMeta: { a: string };
// @ts-expect-error 再次挂校验器后 json 字段类型仍须匹配
const badRetypedMeta: RetypedInput['meta'] = retypedMeta;
void badRetypedMeta;
declare const retypedFlag: 'maybe';
// @ts-expect-error 再次挂校验器后不能接受被收窄掉的枚举值
const badRetypedFlag: RetypedInput['flag'] = retypedFlag;
void badRetypedFlag;
declare const emptyObjBad: number;
// @ts-expect-error rule.object() 不能是 number
const badEmptyObj: RetypedInput['emptyObj'] = emptyObjBad;
void badEmptyObj;

const scalars = pgTable('scalars', {
  ok: withValidator(boolean('ok').notNull(), rule.boolean()),
  n: withValidator(integer('n').notNull(), rule.int()),
  qty: withValidator(integer('qty').notNull(), rule.number()),
  created: withValidator(timestamp('created').notNull(), rule.date()),
  big: withValidator(bigint('big', { mode: 'bigint' }).notNull(), rule.bigint()),
  maybe: withValidator(boolean('maybe'), rule.boolean()),
});
const scalarInput = drizzleInput(scalars);
const scalarOutput = drizzleOutput(scalars);
type ScalarInput = Validator.Infer<typeof scalarInput>;
type ScalarOutput = Validator.Infer<typeof scalarOutput>;
expectType<TypeEqual<ScalarInput['ok'], boolean>>(true);
expectType<TypeEqual<ScalarInput['n'], number>>(true);
expectType<TypeEqual<ScalarInput['qty'], number>>(true);
expectType<TypeEqual<ScalarInput['created'], Date>>(true);
expectType<TypeEqual<ScalarInput['big'], bigint>>(true);
expectType<TypeEqual<ScalarInput['maybe'], boolean | null | undefined>>(true);
expectType<TypeEqual<ScalarOutput['maybe'], boolean | null>>(true);

declare const badOk: string;
// @ts-expect-error boolean 列挂校验器后不能是 string
const badOkValue: ScalarInput['ok'] = badOk;
void badOkValue;
declare const badCreated: string;
// @ts-expect-error date 列挂校验器后不能是 string
const badCreatedValue: ScalarInput['created'] = badCreated;
void badCreatedValue;
declare const badBig: number;
// @ts-expect-error bigint 列挂校验器后不能是 number
const badBigValue: ScalarInput['big'] = badBig;
void badBigValue;

// @ts-expect-error 已 $type 的 text 不能再挂更宽的 string 校验器
withValidator(text('flag').$type<'on' | 'off'>(), rule.string());
// @ts-expect-error 已 $type 的 json 不能挂不兼容的对象校验器
withValidator(json('meta').$type<string>(), details);
// @ts-expect-error boolean 列不能挂 string 校验器
withValidator(boolean('ok'), rule.string());
// @ts-expect-error date 列不能挂 string 校验器
withValidator(timestamp('created'), rule.string());
// @ts-expect-error bigint 列不能挂 int 校验器
withValidator(bigint('big', { mode: 'bigint' }), rule.int());
withValidator(bigint('big53', { mode: 'number' }), rule.int());
// @ts-expect-error number 模式的 bigint 列不能挂 bigint 校验器
withValidator(bigint('big53', { mode: 'number' }), rule.bigint());
// @ts-expect-error 不能把表对象当成列 builder
withValidator(pgTable('users', { id: integer('id') }), details);
// @ts-expect-error text 列不能挂空对象校验器
withValidator(text('name'), {});
// @ts-expect-error 已收窄的枚举列不能再挂回 string
withValidator(withValidator(text('role'), flagRule), rule.string());
// @ts-expect-error json 校验器顶层不能含 null
withValidator(json(), details.nullable());
// @ts-expect-error json 校验器顶层不能含 undefined
withValidator(json(), details.optional());
// @ts-expect-error json 不能挂可空 string
withValidator(json(), rule.string().nullable());
// @ts-expect-error json 不能挂含 null 的联合
withValidator(json(), rule.anyOf([details, rule.literal(null)]));
// @ts-expect-error json 不能挂 null 字面量
withValidator(json(), rule.literal(null));
// @ts-expect-error 可空列也不能把 nullable 写进标记 Infer
withValidator(json('meta'), details.nullable());
withValidator(json(), rule.any());
withValidator(json().array(), rule.array(details));
withValidator(json().array(), rule.array(details.nullable()));
withValidator(
  point('ptxy', { mode: 'xy' }),
  rule.object({ x: rule.number(), y: rule.number() }),
);
// @ts-expect-error point 对象列不能挂 string 校验器
withValidator(point('ptxy', { mode: 'xy' }), rule.string());
withValidator(
  line('lnabc', { mode: 'abc' }),
  rule.object({ a: rule.number(), b: rule.number(), c: rule.number() }),
);
// @ts-expect-error line abc 列不能挂缺字段的对象校验器
withValidator(line('lnabc', { mode: 'abc' }), rule.object({ a: rule.number() }));
